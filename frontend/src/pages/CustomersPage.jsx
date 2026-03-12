import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createCustomer, fetchCustomers, getErrorMessage } from "@/lib/api";
import { toast } from "@/components/ui/sonner";

const EMPTY_FORM = { name: "", phone: "", email: "" };

const formatDate = (value) =>
  new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const loadCustomers = async () => {
    try {
      const data = await fetchCustomers();
      setCustomers(data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Falha ao carregar clientes"));
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsSaving(true);
      await createCustomer(form);
      setForm(EMPTY_FORM);
      toast.success("Cliente cadastrado com sucesso");
      await loadCustomers();
    } catch (error) {
      toast.error(getErrorMessage(error, "Não foi possível cadastrar o cliente"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="customers-page">
      <Card data-testid="customers-create-card">
        <CardHeader>
          <CardTitle data-testid="customers-create-title">Cadastrar cliente</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid grid-cols-1 gap-4 md:grid-cols-4"
            onSubmit={handleSubmit}
            data-testid="customers-create-form"
          >
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="customer-name" data-testid="customer-name-label">
                Nome
              </Label>
              <Input
                id="customer-name"
                placeholder="Nome completo"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                data-testid="customer-name-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-phone" data-testid="customer-phone-label">
                Telefone
              </Label>
              <Input
                id="customer-phone"
                placeholder="(11) 99999-9999"
                value={form.phone}
                onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
                data-testid="customer-phone-input"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email" data-testid="customer-email-label">
                E-mail
              </Label>
              <Input
                id="customer-email"
                type="email"
                placeholder="cliente@email.com"
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
                data-testid="customer-email-input"
              />
            </div>

            <div className="md:col-span-4">
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 md:w-auto"
                disabled={isSaving}
                data-testid="customer-submit-button"
              >
                <Plus className="mr-2 h-4 w-4" />
                {isSaving ? "Salvando..." : "Adicionar cliente"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card data-testid="customers-table-card">
        <CardHeader>
          <CardTitle data-testid="customers-table-title">Clientes cadastrados</CardTitle>
        </CardHeader>
        <CardContent>
          <Table data-testid="customers-table">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Criado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length > 0 ? (
                customers.map((customer) => (
                  <TableRow key={customer.id} data-testid={`customer-row-${customer.id}`}>
                    <TableCell className="font-medium" data-testid={`customer-name-${customer.id}`}>
                      {customer.name}
                    </TableCell>
                    <TableCell data-testid={`customer-phone-${customer.id}`}>{customer.phone}</TableCell>
                    <TableCell data-testid={`customer-email-${customer.id}`}>{customer.email || "-"}</TableCell>
                    <TableCell data-testid={`customer-created-at-${customer.id}`}>{formatDate(customer.created_at)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground" data-testid="customers-empty-state">
                    Nenhum cliente cadastrado ainda.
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
