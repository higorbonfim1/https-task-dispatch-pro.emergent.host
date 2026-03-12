import { NavLink } from "react-router-dom";
import {
  HardDrive,
  LayoutDashboard,
  NotebookPen,
  PanelLeft,
  PanelRight,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/data/constants";

const navIconMap = {
  Dashboard: LayoutDashboard,
  Clientes: Users,
  Equipamentos: HardDrive,
  Ordens: NotebookPen,
};

export const AppSidebar = ({ collapsed, setCollapsed }) => {
  return (
    <aside
      className={`sticky top-0 hidden min-h-screen border-r border-slate-700 bg-slate-900 text-slate-100 md:flex md:flex-col ${collapsed ? "w-[88px]" : "w-[250px]"}`}
      data-testid="main-sidebar"
    >
      <div
        className="flex items-center justify-between border-b border-slate-700 px-4 py-5"
        data-testid="sidebar-brand-area"
      >
        {!collapsed && (
          <div className="fade-in-up" data-testid="sidebar-brand-text">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-300">
              assistência técnica
            </p>
            <h1 className="text-xl font-bold text-white">TechFix Pro</h1>
          </div>
        )}
        <Button
          size="icon"
          variant="ghost"
          className="text-slate-100 hover:bg-slate-800"
          onClick={() => setCollapsed((prev) => !prev)}
          data-testid="sidebar-toggle-button"
        >
          {collapsed ? <PanelRight className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
        </Button>
      </div>

      <nav className="space-y-2 px-3 py-6" data-testid="sidebar-navigation">
        {NAV_ITEMS.map((item, index) => {
          const Icon = navIconMap[item.label] || LayoutDashboard;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              data-testid={`sidebar-link-${item.label.toLowerCase()}`}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${
                  isActive ? "bg-slate-100 text-slate-900" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto px-4 pb-6" data-testid="sidebar-footer">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">
          <p className="text-xs text-slate-300" data-testid="sidebar-footer-note">
            Gestão rápida de ordens para PCs com visualização de status em tempo real.
          </p>
          <PanelLeft className="mt-2 h-4 w-4 text-slate-400" />
        </div>
      </div>
    </aside>
  );
};
