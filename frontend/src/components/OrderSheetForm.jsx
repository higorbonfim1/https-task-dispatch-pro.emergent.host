import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PRIORITY_OPTIONS } from "@/data/constants";

export const OrderSheetForm = ({
  open,
  onOpenChange,
  form,
  setForm,
  customers,
  devices,
  isSaving,
  onSubmit,
}) => {
  const sheetContentRef = useRef(null);
  const customerDevices = devices.filter((item) => item.customer_id === form.customer_id);

  useEffect(() => {
    if (!open || !sheetContentRef.current) {
      return;
    }
    const timeoutId = window.setTimeout(() => {
      sheetContentRef.current?.scrollTo({ top: 0, behavior: "auto" });
    }, 220);

    return () => window.clearTimeout(timeoutId);
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        ref={sheetContentRef}
        className="w-full overflow-y-auto sm:max-w-xl"
        data-testid="create-order-sheet"
      >
        <SheetHeader>
          <SheetTitle data-testid="create-order-sheet-title">Nova ordem de serviço</SheetTitle>
          <SheetDescription data-testid="create-order-sheet-description">
            Abra uma nova OS informando cliente, equipamento e diagnóstico inicial.
          </SheetDescription>
        </SheetHeader>

        <form className="mt-6 space-y-4" onSubmit={onSubmit} data-testid="create-order-form">
          <div className="space-y-2">
            <Label htmlFor="customer" data-testid="create-order-customer-label">
              Cliente
            </Label>
            <Select
              value={form.customer_id}
              onValueChange={(value) => setForm((prev) => ({ ...prev, customer_id: value, device_id: "" }))}
            >
              <SelectTrigger data-testid="create-order-customer-select">
                <SelectValue placeholder="Selecione um cliente" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem
                    key={customer.id}
                    value={customer.id}
                    data-testid={`create-order-customer-option-${customer.id}`}
                  >
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="device" data-testid="create-order-device-label">
              Equipamento
            </Label>
            <Select value={form.device_id} onValueChange={(value) => setForm((prev) => ({ ...prev, device_id: value }))}>
              <SelectTrigger data-testid="create-order-device-select">
                <SelectValue placeholder="Selecione um equipamento" />
              </SelectTrigger>
              <SelectContent>
                {customerDevices.map((device) => (
                  <SelectItem
                    key={device.id}
                    value={device.id}
                    data-testid={`create-order-device-option-${device.id}`}
                  >
                    {device.type} • {device.brand} {device.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="issue_reported" data-testid="create-order-issue-label">
              Defeito relatado
            </Label>
            <Textarea
              id="issue_reported"
              value={form.issue_reported}
              onChange={(event) => setForm((prev) => ({ ...prev, issue_reported: event.target.value }))}
              placeholder="Ex: Notebook não liga após queda de energia"
              data-testid="create-order-issue-input"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="diagnosis" data-testid="create-order-diagnosis-label">
              Diagnóstico inicial
            </Label>
            <Textarea
              id="diagnosis"
              value={form.diagnosis}
              onChange={(event) => setForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
              placeholder="Ex: Suspeita de fonte queimada"
              data-testid="create-order-diagnosis-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="estimated_value" data-testid="create-order-estimated-label">
                Valor estimado (R$)
              </Label>
              <Input
                id="estimated_value"
                type="number"
                min="0"
                value={form.estimated_value}
                onChange={(event) => setForm((prev) => ({ ...prev, estimated_value: Number(event.target.value) }))}
                data-testid="create-order-estimated-input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority" data-testid="create-order-priority-label">
                Prioridade
              </Label>
              <Select value={form.priority} onValueChange={(value) => setForm((prev) => ({ ...prev, priority: value }))}>
                <SelectTrigger data-testid="create-order-priority-select">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((priority) => (
                    <SelectItem
                      key={priority}
                      value={priority}
                      data-testid={`create-order-priority-option-${priority}`}
                    >
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" data-testid="create-order-notes-label">
              Observações
            </Label>
            <Textarea
              id="notes"
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              placeholder="Acessórios recebidos, condição física, etc."
              data-testid="create-order-notes-input"
            />
          </div>

          <Button
            className="w-full bg-primary hover:bg-primary/90"
            type="submit"
            disabled={isSaving}
            data-testid="create-order-submit-button"
          >
            {isSaving ? "Salvando..." : "Criar ordem de serviço"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
};
