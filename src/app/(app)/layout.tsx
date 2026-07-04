import { AppShell } from "@/components/AppShell";

// Layout compartilhado por Importar / Relatório / Mapa.
export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}
