import { useEffect, useMemo, useState } from "react";
import { Banknote, CheckCheck, Clock3, Hourglass } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricCard } from "@/components/MetricCard";
import { StatusBadge } from "@/components/StatusBadge";
import { fetchDashboardMetrics, fetchServiceOrders, getErrorMessage } from "@/lib/api";
import { toast } from "@/components/ui/sonner";

const formatCurrency = (value) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);

const formatDate = (value) =>
  new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    orders_in_progress: 0,
    pending_approval: 0,
    completed_today: 0,
    total_revenue: 0,
  });
  const [latestOrders, setLatestOrders] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [metricsData, ordersData] = await Promise.all([
          fetchDashboardMetrics(),
          fetchServiceOrders(undefined, undefined),
        ]);
        setMetrics(metricsData);
        setLatestOrders(ordersData.slice(0, 5));
      } catch (error) {
        toast.error(getErrorMessage(error, "Falha ao carregar dashboard"));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const metricCards = useMemo(
    () => [
      {
        title: "Ordens em andamento",
        value: metrics.orders_in_progress,
        caption: "Em análise, aprovação ou reparo",
        icon: Hourglass,
        testId: "metric-orders-in-progress",
      },
      {
        title: "Aguardando aprovação",
        value: metrics.pending_approval,
        caption: "Clientes para retorno",
        icon: Clock3,
        testId: "metric-pending-approval",
      },
      {
        title: "Concluídas hoje",
        value: metrics.completed_today,
        caption: "Produtividade diária",
        icon: CheckCheck,
        testId: "metric-completed-today",
      },
      {
        title: "Faturamento",
        value: formatCurrency(metrics.total_revenue),
        caption: "Total de OS finalizadas",
        icon: Banknote,
        testId: "metric-total-revenue",
      },
    ],
    [metrics],
  );

  if (loading) {
    return (
      <div className="space-y-6" data-testid="dashboard-loading-state">
        <p className="text-sm text-muted-foreground">Carregando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="dashboard-page">
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4" data-testid="dashboard-metrics-grid">
        {metricCards.map((item) => (
          <MetricCard key={item.title} {...item} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3" data-testid="dashboard-content-grid">
        <Card className="xl:col-span-2" data-testid="dashboard-latest-orders-card">
          <CardHeader>
            <CardTitle data-testid="dashboard-latest-orders-title">Últimas ordens de serviço</CardTitle>
          </CardHeader>
          <CardContent>
            <Table data-testid="dashboard-latest-orders-table">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {latestOrders.length > 0 ? (
                  latestOrders.map((order) => (
                    <TableRow key={order.id} data-testid={`dashboard-latest-order-row-${order.id}`}>
                      <TableCell data-testid={`dashboard-latest-order-number-${order.id}`}>{order.order_number}</TableCell>
                      <TableCell data-testid={`dashboard-latest-order-customer-${order.id}`}>{order.customer_name}</TableCell>
                      <TableCell>
                        <StatusBadge status={order.status} testId={`dashboard-latest-order-status-${order.id}`} />
                      </TableCell>
                      <TableCell data-testid={`dashboard-latest-order-date-${order.id}`}>{formatDate(order.created_at)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground" data-testid="dashboard-empty-orders">
                      Sem ordens para exibir.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card data-testid="dashboard-performance-card">
          <CardHeader>
            <CardTitle data-testid="dashboard-performance-title">Monitor de performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-hidden rounded-xl border" data-testid="dashboard-image-container">
              <img
                src="https://images.unsplash.com/photo-1709102884400-b50ca1a12bc3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwxfHxjb21wdXRlciUyMHJlcGFpciUyMHRlY2huaWNpYW4lMjB3b3JraW5nfGVufDB8fHx8MTc3MzM1ODUwN3ww&ixlib=rb-4.1.0&q=85"
                alt="Técnico realizando reparo"
                className="h-44 w-full object-cover object-center"
                data-testid="dashboard-support-image"
              />
            </div>
            <p className="text-sm text-muted-foreground" data-testid="dashboard-performance-description">
              Use o painel para manter prazos e previsões financeiras sob controle.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
