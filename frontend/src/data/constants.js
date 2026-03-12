export const STATUS_OPTIONS = [
  "Aberta",
  "Em análise",
  "Aguardando aprovação",
  "Em reparo",
  "Concluída",
  "Entregue",
];

export const PRIORITY_OPTIONS = ["Baixa", "Média", "Alta", "Urgente"];

export const STATUS_BADGE_CLASS = {
  Aberta: "text-slate-700 bg-slate-100 border-slate-200",
  "Em análise": "text-amber-700 bg-amber-50 border-amber-200",
  "Aguardando aprovação": "text-orange-700 bg-orange-50 border-orange-200",
  "Em reparo": "text-blue-700 bg-blue-50 border-blue-200",
  Concluída: "text-emerald-700 bg-emerald-50 border-emerald-200",
  Entregue: "text-indigo-700 bg-indigo-50 border-indigo-200",
};

export const NAV_ITEMS = [
  { label: "Dashboard", path: "/dashboard" },
  { label: "Clientes", path: "/clientes" },
  { label: "Equipamentos", path: "/equipamentos" },
  { label: "Ordens", path: "/ordens" },
];
