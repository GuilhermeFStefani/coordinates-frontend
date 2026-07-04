// ==========================================================================
// Camada de dados (service layer).
//
// Este é o ÚNICO ponto que o restante do app usa para buscar dados. Hoje
// devolve os mocks; ao integrar o backend, troque cada função por um
// `fetch(`${API_BASE_URL}/...`)` mantendo as MESMAS assinaturas — nenhum
// componente precisa mudar.
// ==========================================================================

import type { BatchSummary, GeoFile } from "./types";
import {
  MOCK_BATCH_SUMMARY,
  MOCK_FILES,
  MOCK_REPORT_COUNTS,
} from "./mock-data";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/** true quando um backend real está configurado. */
export const hasBackend = API_BASE_URL.length > 0;

// Simula latência de rede para o mock parecer real (loading states).
function delay<T>(value: T, ms = 250): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** Lista os arquivos processados do relatório. */
export async function fetchFiles(): Promise<GeoFile[]> {
  if (hasBackend) {
    const res = await fetch(`${API_BASE_URL}/files`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Falha ao listar arquivos: ${res.status}`);
    return res.json();
  }
  return delay(MOCK_FILES);
}

/** Busca um arquivo específico pelo id. */
export async function fetchFile(id: string): Promise<GeoFile | undefined> {
  if (hasBackend) {
    const res = await fetch(`${API_BASE_URL}/files/${id}`, {
      cache: "no-store",
    });
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error(`Falha ao buscar arquivo: ${res.status}`);
    return res.json();
  }
  return delay(MOCK_FILES.find((f) => f.id === id));
}

/** Resumo do último lote (card da sidebar). */
export async function fetchBatchSummary(): Promise<BatchSummary> {
  if (hasBackend) {
    const res = await fetch(`${API_BASE_URL}/batches/latest`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Falha ao buscar lote: ${res.status}`);
    return res.json();
  }
  return delay(MOCK_BATCH_SUMMARY);
}

/** Contagens do subtítulo do relatório. */
export async function fetchReportCounts() {
  if (hasBackend) {
    const res = await fetch(`${API_BASE_URL}/report/counts`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Falha ao buscar contagens: ${res.status}`);
    return res.json();
  }
  return delay(MOCK_REPORT_COUNTS);
}

/**
 * Dispara a conversão de um arquivo para PDF. No backend real, isto chama
 * uma Cloud Function / endpoint que devolve progresso (via polling ou SSE).
 * Aqui apenas resolve após um tempo simulando sucesso.
 */
export async function requestPdfConversion(id: string): Promise<void> {
  if (hasBackend) {
    const res = await fetch(`${API_BASE_URL}/files/${id}/convert`, {
      method: "POST",
    });
    if (!res.ok) throw new Error(`Falha ao converter: ${res.status}`);
    return;
  }
  await delay(null, 1500);
}
