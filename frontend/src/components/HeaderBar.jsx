import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const titleMap = {
  "/dashboard": "Dashboard",
  "/clientes": "Clientes",
  "/equipamentos": "Equipamentos",
  "/ordens": "Ordens de Serviço",
};

export const HeaderBar = () => {
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();

  const currentTitle = useMemo(() => titleMap[pathname] || "TechFix Pro", [pathname]);
  const isDark = theme === "dark";

  return (
    <header
      className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between border-b bg-background/80 px-6 backdrop-blur-md"
      data-testid="top-header"
    >
      <div data-testid="header-title-wrapper">
        <h2 className="text-2xl font-bold tracking-tight" data-testid="header-page-title">
          {currentTitle}
        </h2>
        <p className="text-sm text-muted-foreground" data-testid="header-page-subtitle">
          Controle completo da assistência técnica de computadores
        </p>
      </div>

      <div className="flex items-center gap-3" data-testid="header-actions">
        <Sun className="h-4 w-4 text-muted-foreground" />
        <Switch
          checked={isDark}
          onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          data-testid="theme-toggle-switch"
          aria-label="Alternar tema"
        />
        <Moon className="h-4 w-4 text-muted-foreground" />
      </div>
    </header>
  );
};
