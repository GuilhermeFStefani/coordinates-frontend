// ==========================================================================
// Helpers de formatação e metadados de apresentação.
// ==========================================================================

import type { Coord, FileType, Status, Zona } from "./types";

/** Formata uma coordenada como "-23.550520, -46.633308". */
export function formatCoord(c: Coord): string {
  return `${c.lat.toFixed(6)}, ${c.lng.toFixed(6)}`;
}

/** Ícone Material Symbols correspondente ao tipo de arquivo. */
export function fileIcon(type: FileType): string {
  return type === "dwg" ? "architecture" : "picture_as_pdf";
}

/** Data/hora curta pt-BR: "02/07/2026 · 14:32". */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const date = d.toLocaleDateString("pt-BR");
  const time = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${date} · ${time}`;
}

/** "02 jul · 14:28" para o card de último lote. */
export function formatShortDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = String(d.getDate()).padStart(2, "0");
  const month = d
    .toLocaleDateString("pt-BR", { month: "short" })
    .replace(".", "");
  const time = d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} ${month} · ${time}`;
}

export const STATUS_META: Record<
  Status,
  { label: string; color: string; bg: string }
> = {
  sucesso: { label: "Sucesso", color: "var(--success)", bg: "var(--success-bg)" },
  sem_coords: {
    label: "Sem coords",
    color: "var(--warning)",
    bg: "var(--warning-bg)",
  },
  erro: { label: "Erro", color: "var(--danger)", bg: "var(--danger-bg)" },
};

export function zonaLabel(zona: Zona): string {
  if (zona === "urbano") return "Urbano";
  if (zona === "rural") return "Rural";
  return "—";
}
