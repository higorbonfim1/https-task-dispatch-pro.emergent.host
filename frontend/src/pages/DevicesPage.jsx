import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { createDevice, fetchCustomers, fetchDevices, getErrorMessage } from "@/lib/api";
import { toast } from "@/components/ui/sonner";

const EMPTY_FORM = {
  customer_id: "",
  type: "Desktop",
  brand: "",
  model: "",
  serial_number: "",
  accessories: "",
  password_hint: "",
};

const DEVICE_TYPES = ["Desktop", "Notebook", "All-in-One", "Mini PC"];

export default function DevicesPage() {
  const [customers, setCustomers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    try {
      const [customersData, devicesData] = await Promise.all([fetchCustomers(), fetchDevices()]);
      setCustomers(customersData);
      setDevices(devicesData);
    } catch (error) {
      toast.error(getErrorMessage(error, "Falha ao carregar equipamentos"));
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSaving(true);
      await createDevice({
        ...form,
        accessories: form.accessories
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setForm(EMPTY_FORM);
      toast.success("Equipamento cadastrado com sucesso");
      await loadData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Não foi possível cadastrar o equipamento"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="devices-page">
      <Card data-testid="devices-create-card">
        <CardHeader>
          <CardTitle data-testid="devices-create-title">Cadastrar equipamento</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid grid-cols-1 gap-4 md:grid-cols-3" onSubmit={handleSubmit} data-testid="devices-create-form">
            <div className="space-y-2 md:col-span-2">
              <Label data-testid="device-customer-label">Cliente</Label>
              <Select value={form.customer_id} onValueChange={(value) => setForm((prev) => ({ ...prev, customer_id: value }))}>
                <SelectTrigger data-testid="device-customer-select">
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id} data-testid={`device-customer-option-${customer.id}`}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label data-testid="device-type-label">Tipo</Label>
              <Select value={form.type} onValueChange={(value) => setForm((prev) => ({ ...prev, type: value }))}>
                <SelectTrigger data-testid="device-type-select">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  {DEVICE_TYPES.map((type) => (
                    <SelectItem key={type} value={type} data-testid={`device-type-option-${type}`}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="device-brand" data-testid="device-brand-label">
                Marca
              </Label>
              <Input
                id="device-brand"
                value={form.brand}
                onChange={(event) => setForm((prev) => ({ ...prev, brand: event.target.value }))}
                data-testid="device-brand-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="device-model" data-testid="device-model-label">
                Modelo
              </Label>
              <Input
                id="device-model"
                value={form.model}
                onChange={(event) => setForm((prev) => ({ ...prev, model: event.target.value }))}
                data-testid="device-model-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="device-serial" data-testid="device-serial-label">
                Nº de série
              </Label>
              <Input
                id="device-serial"
                value={form.serial_number}
                onChange={(event) => setForm((prev) => ({ ...prev, serial_number: event.target.value }))}
                data-testid="device-serial-input"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="device-accessories" data-testid="device-accessories-label">
                Acessórios (separar por vírgula)
              </Label>
              <Input
                id="device-accessories"
                value={form.accessories}
                onChange={(event) => setForm((prev) => ({ ...prev, accessories: event.target.value }))}
                data-testid="device-accessories-input"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="device-password" data-testid="device-password-label">
                Senha/observação
              </Label>
              <Input
                id="device-password"
                value={form.password_hint}
                onChange={(event) => setForm((prev) => ({ ...prev, password_hint: event.target.value }))}
                data-testid="device-password-input"
              />
            </div>

            <div className="md:col-span-3">
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 md:w-auto"
                disabled={isSaving}
                data-testid="device-submit-button"
              >
                <Plus className="mr-2 h-4 w-4" />
                {isSaving ? "Salvando..." : "Adicionar equipamento"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card data-testid="devices-table-card">
        <CardHeader>
          <CardTitle data-testid="devices-table-title">Equipamentos cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <Table data-testid="devices-table">
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Equipamento</TableHead>
                <TableHead>Série</TableHead>
                <TableHead>Acessórios</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {devices.length > 0 ? (
                devices.map((device) => (
                  <TableRow key={device.id} data-testid={`device-row-${device.id}`}>
                    <TableCell data-testid={`device-customer-${device.id}`}>{device.customer_name}</TableCell>
                    <TableCell data-testid={`device-label-${device.id}`}>
                      {device.type} • {device.brand} {device.model}
                    </TableCell>
                    <TableCell data-testid={`device-serial-value-${device.id}`}>{device.serial_number || "-"}</TableCell>
                    <TableCell data-testid={`device-accessories-value-${device.id}`}>
                      {device.accessories?.length > 0 ? device.accessories.join(", ") : "-"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground" data-testid="devices-empty-state">
                    Nenhum equipamento cadastrado ainda.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
