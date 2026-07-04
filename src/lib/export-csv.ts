// Exporta as linhas do relatório como CSV (abre no Excel).
import type { GeoFile } from "./types";
import { formatDateTime, zonaLabel } from "./format";

const STATUS_LABEL: Record<GeoFile["status"], string> = {
  sucesso: "Sucesso",
  sem_coords: "Sem coordenadas",
  erro: "Erro",
};

function csvCell(value: string): string {
  // Escapa aspas e envolve campos com separadores/quebras.
  if (/[";\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function exportFilesToCsv(files: GeoFile[], filename = "relatorio.csv") {
  const header = [
    "Arquivo",
    "Obra",
    "Coordenada",
    "Zona",
    "Método",
    "Status",
    "Vértices",
    "Datum",
    "Processado em",
  ];

  const rows = files.map((f) => {
    const first = f.coords[0];
    const coord = first
      ? `${first.lat.toFixed(6)}, ${first.lng.toFixed(6)}`
      : "";
    return [
      f.name,
      f.obra,
      coord,
      zonaLabel(f.zona),
      f.metodo,
      STATUS_LABEL[f.status],
      String(f.totalVertices ?? f.coords.length),
      f.datum,
      formatDateTime(f.processedAt),
    ].map(csvCell);
  });

  // `;` como separador (padrão do Excel pt-BR) e BOM para acentuação correta.
  const content =
    "﻿" + [header, ...rows].map((r) => r.join(";")).join("\r\n");

  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
