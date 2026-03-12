import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderSheetForm } from "@/components/OrderSheetForm";
import { DeleteOrderDialog } from "@/components/DeleteOrderDialog";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "@/data/constants";
import {
  createServiceOrder,
  deleteServiceOrder,
  fetchCustomers,
  fetchDevices,
  fetchServiceOrders,
  getErrorMessage,
  updateServiceOrder,
} from "@/lib/api";
import { toast } from "@/components/ui/sonner";

const EMPTY_ORDER_FORM = {
  customer_id: "",
  device_id: "",
  issue_reported: "",
  diagnosis: "",
  estimated_value: 0,
  final_value: 0,
  priority: "Média",
  notes: "",
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export default function OrdersPage() {
  const [customers, setCustomers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [orderForm, setOrderForm] = useState(EMPTY_ORDER_FORM);
  const [detailForm, setDetailForm] = useState({
    status: "",
    diagnosis: "",
    final_value: 0,
    estimated_value: 0,
    priority: "Média",
    notes: "",
    action_note: "",
  });
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedOrderId) || null,
    [orders, selectedOrderId],
  );

  const loadReferenceData = async () => {
    try {
      const [customersData, devicesData] = await Promise.all([fetchCustomers(), fetchDevices()]);
      setCustomers(customersData);
      setDevices(devicesData);
    } catch (error) {
      toast.error(getErrorMessage(error, "Falha ao carregar dados de referência"));
    }
  };

  const loadOrders = async (status = statusFilter, search = searchTerm) => {
    try {
      const data = await fetchServiceOrders(status, search);
      setOrders(data);
      if (!selectedOrderId && data.length > 0) {
        setSelectedOrderId(data[0].id);
      }
      if (selectedOrderId && !data.some((item) => item.id === selectedOrderId)) {
        setSelectedOrderId(data[0]?.id || "");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Falha ao carregar ordens"));
    }
  };

  useEffect(() => {
    loadReferenceData();
  }, []);

  useEffect(() => {
    loadOrders(statusFilter, searchTerm);
  }, [statusFilter]);

  useEffect(() => {
    if (!selectedOrder) {
      return;
    }
    setDetailForm({
      status: selectedOrder.status,
      diagnosis: selectedOrder.diagnosis,
      final_value: selectedOrder.final_value,
      estimated_value: selectedOrder.estimated_value,
      priority: selectedOrder.priority,
      notes: selectedOrder.notes,
      action_note: "",
    });
  }, [selectedOrder]);

  const handleCreateOrder = async (event) => {
    event.preventDefault();
    try {
      setIsCreating(true);
      await createServiceOrder(orderForm);
      toast.success("Ordem de serviço criada com sucesso");
      setOrderForm(EMPTY_ORDER_FORM);
      setIsSheetOpen(false);
      await loadOrders();
    } catch (error) {
      toast.error(getErrorMessage(error, "Não foi possível criar a ordem"));
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) {
      return;
    }
    try {
      setIsUpdating(true);
      await updateServiceOrder(selectedOrder.id, detailForm);
      toast.success("Ordem atualizada");
      await loadOrders();
    } catch (error) {
      toast.error(getErrorMessage(error, "Falha ao atualizar a ordem"));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder) {
      return;
    }
    try {
      setIsDeleting(true);
      await deleteServiceOrder(selectedOrder.id);
      toast.success("Ordem removida com sucesso");
      setIsDeleteDialogOpen(false);
      await loadOrders();
    } catch (error) {
      toast.error(getErrorMessage(error, "Não foi possível remover a ordem"));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="orders-page">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between" data-testid="orders-toolbar">
        <div className="flex flex-1 flex-col gap-4 md:flex-row" data-testid="orders-filter-group">
          <div className="relative max-w-lg flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar por ID, cliente ou equipamento"
              className="pl-9"
              data-testid="orders-search-input"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[240px]" data-testid="orders-status-filter-select">
              <SelectValue placeholder="Filtrar status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos" data-testid="orders-status-filter-option-todos">
                Todos
              </SelectItem>
              {STATUS_OPTIONS.map((status) => (
                <SelectItem key={status} value={status} data-testid={`orders-status-filter-option-${status}`}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => loadOrders(statusFilter, searchTerm)}
            data-testid="orders-apply-filter-button"
          >
            Aplicar filtro
          </Button>
        </div>

        <Button className="bg-primary hover:bg-primary/90" onClick={() => setIsSheetOpen(true)} data-testid="orders-new-button">
          <Plus className="mr-2 h-4 w-4" />
          Nova OS
        </Button>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3" data-testid="orders-content-grid">
        <Card className="xl:col-span-2" data-testid="orders-list-card">
          <CardHeader>
            <CardTitle data-testid="orders-list-title">Lista de ordens de serviço</CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <div className="space-y-4 rounded-xl border border-dashed p-8 text-center" data-testid="orders-empty-state">
                <img
                  src="https://images.pexels.com/photos/31725401/pexels-photo-31725401.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                  alt="Técnico analisando hardware"
                  className="mx-auto h-40 w-full max-w-md rounded-lg object-cover object-center"
                  data-testid="orders-empty-state-image"
                />
                <p className="text-sm text-muted-foreground" data-testid="orders-empty-state-text">
                  Nenhuma ordem encontrada para os filtros selecionados.
                </p>
              </div>
            ) : (
              <Table data-testid="orders-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Equipamento</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Prioridade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={selectedOrderId === order.id ? "bg-muted/50" : ""}
                      data-testid={`orders-row-${order.id}`}
                    >
                      <TableCell className="font-medium" data-testid={`orders-number-${order.id}`}>
                        {order.order_number}
                      </TableCell>
                      <TableCell data-testid={`orders-customer-${order.id}`}>{order.customer_name}</TableCell>
                      <TableCell data-testid={`orders-equipment-${order.id}`}>{order.equipment_summary}</TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} testId={`orders-status-${order.id}`} />
                      </TableCell>
                      <TableCell data-testid={`orders-date-${order.id}`}>{formatDate(order.created_at)}</TableCell>
                      <TableCell data-testid={`orders-priority-${order.id}`}>{order.priority}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card data-testid="orders-detail-card">
          <CardHeader>
            <CardTitle data-testid="orders-detail-title">Detalhes da OS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selectedOrder ? (
              <p className="text-sm text-muted-foreground" data-testid="orders-detail-empty-state">
                Selecione uma ordem para editar status e informações.
              </p>
            ) : (
              <>
                <div className="rounded-lg border p-3" data-testid="orders-detail-summary">
                  <p className="text-sm font-semibold" data-testid="orders-detail-number">
                    {selectedOrder.order_number}
                  </p>
                  <p className="text-sm text-muted-foreground" data-testid="orders-detail-customer">
                    {selectedOrder.customer_name}
                  </p>
                  <p className="text-sm text-muted-foreground" data-testid="orders-detail-equipment">
                    {selectedOrder.equipment_summary}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label data-testid="orders-detail-status-label">Status</Label>
                  <Select
                    value={detailForm.status}
                    onValueChange={(value) => setDetailForm((prev) => ({ ...prev, status: value }))}
                  >
                    <SelectTrigger data-testid="orders-detail-status-select">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((status) => (
                        <SelectItem key={status} value={status} data-testid={`orders-detail-status-option-${status}`}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label data-testid="orders-detail-priority-label">Prioridade</Label>
                  <Select
                    value={detailForm.priority}
                    onValueChange={(value) => setDetailForm((prev) => ({ ...prev, priority: value }))}
                  >
                    <SelectTrigger data-testid="orders-detail-priority-select">
                      <SelectValue placeholder="Prioridade" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((priority) => (
                        <SelectItem
                          key={priority}
                          value={priority}
                          data-testid={`orders-detail-priority-option-${priority}`}
                        >
                          {priority}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="detail-estimated" data-testid="orders-detail-estimated-label">
                      Valor estimado
                    </Label>
                    <Input
                      id="detail-estimated"
                      type="number"
                      min="0"
                      value={detailForm.estimated_value}
                      onChange={(event) =>
                        setDetailForm((prev) => ({ ...prev, estimated_value: Number(event.target.value) }))
                      }
                      data-testid="orders-detail-estimated-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="detail-final" data-testid="orders-detail-final-label">
                      Valor final
                    </Label>
                    <Input
                      id="detail-final"
                      type="number"
                      min="0"
                      value={detailForm.final_value}
                      onChange={(event) => setDetailForm((prev) => ({ ...prev, final_value: Number(event.target.value) }))}
                      data-testid="orders-detail-final-input"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detail-diagnosis" data-testid="orders-detail-diagnosis-label">
                    Diagnóstico
                  </Label>
                  <Textarea
                    id="detail-diagnosis"
                    value={detailForm.diagnosis}
                    onChange={(event) => setDetailForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
                    data-testid="orders-detail-diagnosis-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detail-notes" data-testid="orders-detail-notes-label">
                    Observações
                  </Label>
                  <Textarea
                    id="detail-notes"
                    value={detailForm.notes}
                    onChange={(event) => setDetailForm((prev) => ({ ...prev, notes: event.target.value }))}
                    data-testid="orders-detail-notes-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detail-action-note" data-testid="orders-detail-action-note-label">
                    Nota da atualização
                  </Label>
                  <Textarea
                    id="detail-action-note"
                    value={detailForm.action_note}
                    onChange={(event) => setDetailForm((prev) => ({ ...prev, action_note: event.target.value }))}
                    placeholder="Ex: cliente aprovou troca da fonte"
                    data-testid="orders-detail-action-note-input"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    onClick={handleUpdateOrder}
                    disabled={isUpdating}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="orders-detail-save-button"
                  >
                    {isUpdating ? "Salvando..." : "Salvar atualização"}
                  </Button>

                  <Button
                    variant="outline"
                    className="border-rose-200 text-rose-700 hover:bg-rose-50"
                    onClick={() => setIsDeleteDialogOpen(true)}
                    data-testid="orders-detail-delete-button"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remover ordem
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <OrderSheetForm
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        form={orderForm}
        setForm={setOrderForm}
        customers={customers}
        devices={devices}
        isSaving={isCreating}
        onSubmit={handleCreateOrder}
      />

      <DeleteOrderDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        orderNumber={selectedOrder?.order_number || ""}
        isDeleting={isDeleting}
        onConfirm={handleDeleteOrder}
      />
    </div>
  );
}
