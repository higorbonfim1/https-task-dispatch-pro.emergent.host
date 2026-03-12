from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


STATUS_OPTIONS = [
    "Aberta",
    "Em análise",
    "Aguardando aprovação",
    "Em reparo",
    "Concluída",
    "Entregue",
]
PRIORITY_OPTIONS = ["Baixa", "Média", "Alta", "Urgente"]
IN_PROGRESS_STATUSES = {"Em análise", "Aguardando aprovação", "Em reparo"}


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def parse_iso_date(date_str: Optional[str]):
    if not date_str:
        return None
    try:
        return datetime.fromisoformat(date_str).date()
    except ValueError:
        return None


class AppBaseModel(BaseModel):
    model_config = ConfigDict(extra="ignore")


class CustomerCreate(AppBaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=30)
    email: Optional[EmailStr] = None


class CustomerResponse(CustomerCreate):
    id: str
    created_at: str


class DeviceCreate(AppBaseModel):
    customer_id: str
    type: Literal["Desktop", "Notebook", "All-in-One", "Mini PC"] = "Desktop"
    brand: str = Field(min_length=2, max_length=60)
    model: str = Field(min_length=2, max_length=80)
    serial_number: Optional[str] = Field(default=None, max_length=80)
    accessories: List[str] = Field(default_factory=list)
    password_hint: Optional[str] = Field(default=None, max_length=200)


class DeviceResponse(DeviceCreate):
    id: str
    customer_name: str
    created_at: str


class StatusHistoryItem(AppBaseModel):
    status: str
    note: str
    changed_at: str


class ServiceOrderCreate(AppBaseModel):
    customer_id: str
    device_id: str
    issue_reported: str = Field(min_length=4, max_length=500)
    diagnosis: str = Field(default="", max_length=1200)
    estimated_value: float = Field(default=0, ge=0)
    final_value: float = Field(default=0, ge=0)
    priority: Literal["Baixa", "Média", "Alta", "Urgente"] = "Média"
    notes: str = Field(default="", max_length=1200)


class ServiceOrderUpdate(AppBaseModel):
    status: Optional[Literal[
        "Aberta",
        "Em análise",
        "Aguardando aprovação",
        "Em reparo",
        "Concluída",
        "Entregue",
    ]] = None
    diagnosis: Optional[str] = Field(default=None, max_length=1200)
    estimated_value: Optional[float] = Field(default=None, ge=0)
    final_value: Optional[float] = Field(default=None, ge=0)
    priority: Optional[Literal["Baixa", "Média", "Alta", "Urgente"]] = None
    notes: Optional[str] = Field(default=None, max_length=1200)
    action_note: Optional[str] = Field(default=None, max_length=500)


class ServiceOrderResponse(AppBaseModel):
    id: str
    order_number: str
    customer_id: str
    customer_name: str
    device_id: str
    equipment_summary: str
    issue_reported: str
    diagnosis: str
    estimated_value: float
    final_value: float
    priority: str
    status: str
    notes: str
    status_history: List[StatusHistoryItem]
    created_at: str
    updated_at: str


class DashboardMetricsResponse(AppBaseModel):
    orders_in_progress: int
    pending_approval: int
    completed_today: int
    total_revenue: float

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "API de Ordem de Serviço ativa"}


@api_router.get("/service-orders/meta")
async def get_service_order_meta():
    return {
        "status_options": STATUS_OPTIONS,
        "priority_options": PRIORITY_OPTIONS,
    }


@api_router.post("/customers", response_model=CustomerResponse, status_code=201)
async def create_customer(payload: CustomerCreate):
    customer = payload.model_dump()
    customer["id"] = str(uuid.uuid4())
    customer["created_at"] = utc_now_iso()
    await db.customers.insert_one(customer)
    return customer


@api_router.get("/customers", response_model=List[CustomerResponse])
async def list_customers():
    customers = await db.customers.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return customers


@api_router.post("/devices", response_model=DeviceResponse, status_code=201)
async def create_device(payload: DeviceCreate):
    customer = await db.customers.find_one({"id": payload.customer_id}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")

    device = payload.model_dump()
    device["id"] = str(uuid.uuid4())
    device["customer_name"] = customer["name"]
    device["created_at"] = utc_now_iso()
    await db.devices.insert_one(device)
    return device


@api_router.get("/devices", response_model=List[DeviceResponse])
async def list_devices(customer_id: Optional[str] = Query(default=None)):
    query = {"customer_id": customer_id} if customer_id else {}
    devices = await db.devices.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return devices


@api_router.post("/service-orders", response_model=ServiceOrderResponse, status_code=201)
async def create_service_order(payload: ServiceOrderCreate):
    customer = await db.customers.find_one({"id": payload.customer_id}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")

    device = await db.devices.find_one({"id": payload.device_id}, {"_id": 0})
    if not device:
        raise HTTPException(status_code=404, detail="Equipamento não encontrado")
    if device["customer_id"] != payload.customer_id:
        raise HTTPException(
            status_code=400,
            detail="Este equipamento não pertence ao cliente informado",
        )

    now_iso = utc_now_iso()
    order_number = f"OS-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:4].upper()}"
    service_order = payload.model_dump()
    service_order["id"] = str(uuid.uuid4())
    service_order["order_number"] = order_number
    service_order["customer_name"] = customer["name"]
    service_order["equipment_summary"] = f"{device['type']} • {device['brand']} {device['model']}"
    service_order["status"] = "Aberta"
    service_order["status_history"] = [
        {
            "status": "Aberta",
            "note": "Ordem criada",
            "changed_at": now_iso,
        }
    ]
    service_order["created_at"] = now_iso
    service_order["updated_at"] = now_iso

    await db.service_orders.insert_one(service_order)
    return service_order


@api_router.get("/service-orders", response_model=List[ServiceOrderResponse])
async def list_service_orders(
    status: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
):
    query = {}
    if status and status != "Todos":
        query["status"] = status

    if search:
        query["$or"] = [
            {"order_number": {"$regex": search, "$options": "i"}},
            {"customer_name": {"$regex": search, "$options": "i"}},
            {"equipment_summary": {"$regex": search, "$options": "i"}},
        ]

    service_orders = (
        await db.service_orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    )
    return service_orders


@api_router.get("/service-orders/{order_id}", response_model=ServiceOrderResponse)
async def get_service_order(order_id: str):
    service_order = await db.service_orders.find_one({"id": order_id}, {"_id": 0})
    if not service_order:
        raise HTTPException(status_code=404, detail="Ordem de serviço não encontrada")
    return service_order


@api_router.patch("/service-orders/{order_id}", response_model=ServiceOrderResponse)
async def update_service_order(order_id: str, payload: ServiceOrderUpdate):
    service_order = await db.service_orders.find_one({"id": order_id}, {"_id": 0})
    if not service_order:
        raise HTTPException(status_code=404, detail="Ordem de serviço não encontrada")

    updates = payload.model_dump(exclude_none=True)
    action_note = updates.pop("action_note", "")

    if not updates:
        raise HTTPException(status_code=400, detail="Nenhum campo enviado para atualização")

    if "status" in updates and updates["status"] != service_order["status"]:
        current_history = service_order.get("status_history", [])
        current_history.append(
            {
                "status": updates["status"],
                "note": action_note or f"Status alterado para {updates['status']}",
                "changed_at": utc_now_iso(),
            }
        )
        updates["status_history"] = current_history

    updates["updated_at"] = utc_now_iso()

    await db.service_orders.update_one({"id": order_id}, {"$set": updates})
    updated_order = await db.service_orders.find_one({"id": order_id}, {"_id": 0})
    return updated_order


@api_router.delete("/service-orders/{order_id}")
async def delete_service_order(order_id: str):
    result = await db.service_orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ordem de serviço não encontrada")
    return {"message": "Ordem de serviço removida com sucesso"}


@api_router.get("/dashboard/metrics", response_model=DashboardMetricsResponse)
async def get_dashboard_metrics():
    orders = await db.service_orders.find({}, {"_id": 0}).to_list(2000)
    today = datetime.now(timezone.utc).date()

    orders_in_progress = sum(1 for order in orders if order.get("status") in IN_PROGRESS_STATUSES)
    pending_approval = sum(
        1 for order in orders if order.get("status") == "Aguardando aprovação"
    )

    completed_today = 0
    total_revenue = 0.0
    for order in orders:
        if order.get("status") in {"Concluída", "Entregue"}:
            updated_at_date = parse_iso_date(order.get("updated_at"))
            if updated_at_date == today:
                completed_today += 1
            total_revenue += float(order.get("final_value", 0) or 0)

    return {
        "orders_in_progress": orders_in_progress,
        "pending_approval": pending_approval,
        "completed_today": completed_today,
        "total_revenue": round(total_revenue, 2),
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()