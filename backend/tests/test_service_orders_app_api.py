"""Pytest coverage for service desk MVP APIs: customers, devices, service-orders, and dashboard metrics."""

import os
import time
from datetime import datetime

import pytest
import requests


BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")


def unique_suffix() -> str:
    return f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{int(time.time() * 1000) % 100000}"


@pytest.fixture(scope="session")
def api_client():
    if not BASE_URL:
        pytest.skip("REACT_APP_BACKEND_URL is not set")
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture
def created_entities(api_client):
    suffix = unique_suffix()

    customer_payload = {
        "name": f"TEST Cliente {suffix}",
        "phone": "11999999999",
        "email": f"test-{suffix}@example.com",
    }
    customer_res = api_client.post(f"{BASE_URL}/api/customers", json=customer_payload, timeout=30)
    assert customer_res.status_code == 200
    customer = customer_res.json()
    assert customer["name"] == customer_payload["name"]
    assert isinstance(customer["id"], str)

    device_payload = {
        "customer_id": customer["id"],
        "type": "Notebook",
        "brand": "TESTBrand",
        "model": f"Model-{suffix}",
        "serial_number": f"SN-{suffix}",
        "accessories": ["fonte", "mochila"],
        "password_hint": "1234",
    }
    device_res = api_client.post(f"{BASE_URL}/api/devices", json=device_payload, timeout=30)
    assert device_res.status_code == 200
    device = device_res.json()
    assert device["customer_id"] == customer["id"]
    assert device["brand"] == "TESTBrand"

    order_payload = {
        "customer_id": customer["id"],
        "device_id": device["id"],
        "issue_reported": "TEST não liga após queda de energia",
        "diagnosis": "",
        "estimated_value": 150.0,
        "final_value": 0,
        "priority": "Média",
        "notes": "",
    }
    order_res = api_client.post(f"{BASE_URL}/api/service-orders", json=order_payload, timeout=30)
    assert order_res.status_code == 200
    order = order_res.json()
    assert order["customer_id"] == customer["id"]
    assert order["device_id"] == device["id"]

    yield {
        "customer": customer,
        "device": device,
        "order": order,
        "payloads": {
            "customer": customer_payload,
            "device": device_payload,
            "order": order_payload,
        },
    }

    api_client.delete(f"{BASE_URL}/api/service-orders/{order['id']}", timeout=30)


def test_root_health(api_client):
    response = api_client.get(f"{BASE_URL}/api/", timeout=30)
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "API de Ordem de Serviço ativa"


def test_create_customer_and_list_persistence(api_client):
    suffix = unique_suffix()
    payload = {
        "name": f"TEST Cliente Lista {suffix}",
        "phone": "11988887777",
        "email": f"list-{suffix}@example.com",
    }
    create_response = api_client.post(f"{BASE_URL}/api/customers", json=payload, timeout=30)
    assert create_response.status_code == 200
    created = create_response.json()
    assert created["email"] == payload["email"]

    list_response = api_client.get(f"{BASE_URL}/api/customers", timeout=30)
    assert list_response.status_code == 200
    customers = list_response.json()
    matched = [item for item in customers if item["id"] == created["id"]]
    assert len(matched) == 1
    assert matched[0]["name"] == payload["name"]


def test_create_device_with_invalid_customer_returns_404(api_client):
    payload = {
        "customer_id": "non-existent-customer",
        "type": "Desktop",
        "brand": "Marca X",
        "model": "Modelo Y",
        "serial_number": "SERIAL-123",
        "accessories": [],
        "password_hint": "",
    }
    response = api_client.post(f"{BASE_URL}/api/devices", json=payload, timeout=30)
    assert response.status_code == 404
    data = response.json()
    assert data["detail"] == "Cliente não encontrado"


def test_create_and_list_device_persistence(created_entities, api_client):
    customer = created_entities["customer"]
    device = created_entities["device"]
    response = api_client.get(f"{BASE_URL}/api/devices", params={"customer_id": customer["id"]}, timeout=30)
    assert response.status_code == 200
    devices = response.json()
    matched = [item for item in devices if item["id"] == device["id"]]
    assert len(matched) == 1
    assert matched[0]["customer_id"] == customer["id"]


def test_create_update_get_service_order_flow(created_entities, api_client):
    order = created_entities["order"]
    patch_payload = {
        "status": "Em reparo",
        "priority": "Alta",
        "estimated_value": 250.5,
        "final_value": 310.0,
        "diagnosis": "TEST trocada fonte e feito limpeza",
        "notes": "TEST aprovado por telefone",
        "action_note": "Atualização via pytest",
    }
    patch_response = api_client.patch(
        f"{BASE_URL}/api/service-orders/{order['id']}",
        json=patch_payload,
        timeout=30,
    )
    assert patch_response.status_code == 200
    patched = patch_response.json()
    assert patched["status"] == "Em reparo"
    assert patched["final_value"] == 310.0
    assert patched["priority"] == "Alta"
    assert patched["status_history"][-1]["note"] == "Atualização via pytest"

    get_response = api_client.get(f"{BASE_URL}/api/service-orders/{order['id']}", timeout=30)
    assert get_response.status_code == 200
    fetched = get_response.json()
    assert fetched["diagnosis"] == "TEST trocada fonte e feito limpeza"
    assert fetched["notes"] == "TEST aprovado por telefone"


def test_service_order_update_without_fields_returns_400(created_entities, api_client):
    order = created_entities["order"]
    response = api_client.patch(f"{BASE_URL}/api/service-orders/{order['id']}", json={}, timeout=30)
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Nenhum campo enviado para atualização"


def test_delete_service_order_and_verify_404(created_entities, api_client):
    suffix = unique_suffix()
    customer = created_entities["customer"]
    device = created_entities["device"]
    create_payload = {
        "customer_id": customer["id"],
        "device_id": device["id"],
        "issue_reported": f"TEST deletar ordem {suffix}",
        "diagnosis": "",
        "estimated_value": 0,
        "final_value": 0,
        "priority": "Baixa",
        "notes": "",
    }
    create_response = api_client.post(f"{BASE_URL}/api/service-orders", json=create_payload, timeout=30)
    assert create_response.status_code == 200
    created_order = create_response.json()

    delete_response = api_client.delete(f"{BASE_URL}/api/service-orders/{created_order['id']}", timeout=30)
    assert delete_response.status_code == 200
    delete_data = delete_response.json()
    assert delete_data["message"] == "Ordem de serviço removida com sucesso"

    get_response = api_client.get(f"{BASE_URL}/api/service-orders/{created_order['id']}", timeout=30)
    assert get_response.status_code == 404


def test_dashboard_metrics_schema(api_client):
    response = api_client.get(f"{BASE_URL}/api/dashboard/metrics", timeout=30)
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["orders_in_progress"], int)
    assert isinstance(data["pending_approval"], int)
    assert isinstance(data["completed_today"], int)
    assert isinstance(data["total_revenue"], (int, float))


def test_dashboard_metrics_reflect_concluded_order(created_entities, api_client):
    order = created_entities["order"]

    before_response = api_client.get(f"{BASE_URL}/api/dashboard/metrics", timeout=30)
    assert before_response.status_code == 200
    before = before_response.json()

    update_payload = {
        "status": "Concluída",
        "final_value": 500.0,
        "action_note": "TEST concluída para validar dashboard",
    }
    update_response = api_client.patch(
        f"{BASE_URL}/api/service-orders/{order['id']}",
        json=update_payload,
        timeout=30,
    )
    assert update_response.status_code == 200
    updated = update_response.json()
    assert updated["status"] == "Concluída"
    assert updated["final_value"] == 500.0

    after_response = api_client.get(f"{BASE_URL}/api/dashboard/metrics", timeout=30)
    assert after_response.status_code == 200
    after = after_response.json()

    assert after["completed_today"] >= before["completed_today"]
    assert after["total_revenue"] >= before["total_revenue"]
