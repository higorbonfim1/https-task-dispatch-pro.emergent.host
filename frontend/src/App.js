import { useState } from "react";
import "@/App.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppSidebar } from "@/components/AppSidebar";
import { HeaderBar } from "@/components/HeaderBar";
import DashboardPage from "@/pages/DashboardPage";
import CustomersPage from "@/pages/CustomersPage";
import DevicesPage from "@/pages/DevicesPage";
import OrdersPage from "@/pages/OrdersPage";

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="app-shell" data-testid="app-shell">
      <AppSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className="app-main" data-testid="app-main-content">
        <HeaderBar />
        <section className="app-content" data-testid="app-route-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/clientes" element={<CustomersPage />} />
            <Route path="/equipamentos" element={<DevicesPage />} />
            <Route path="/ordens" element={<OrdersPage />} />
          </Routes>
        </section>
      </main>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
      <Toaster position="top-right" data-testid="global-toaster" />
    </BrowserRouter>
  );
}

export default App;
