// Itens de navegação compartilhados entre sidebar e (eventual) topbar.
export interface NavItem {
  href: string;
  label: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/importar", label: "Importar", icon: "upload_file" },
  { href: "/relatorio", label: "Relatório", icon: "table_rows" },
  { href: "/mapa", label: "Mapa", icon: "map" },
];
