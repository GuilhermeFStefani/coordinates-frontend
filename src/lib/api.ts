// ==========================================================================
// Camada de dados (service layer).
//
// Este é o ÚNICO ponto que o restante do app usa para buscar dados. Todas as
// funções falam com o backend Django (api-coordinates) via HTTP — não há mais
// dados mock. Configure NEXT_PUBLIC_API_BASE_URL (ex.: http://localhost:8000/api).
// ==========================================================================

import type { BatchSummary, GeoFile } from "./types";

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

if (!API_BASE_URL && typeof window !== "undefined") {
  // Falha explícita e cedo: sem backend configurado o app não tem dados.
  console.error(
    "NEXT_PUBLIC_API_BASE_URL não configurada — o frontend não tem de onde buscar dados.",
  );
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${path} falhou: ${res.status}`);
  return res.json();
}

/** Lista os arquivos processados do relatório. */
export function fetchFiles(): Promise<GeoFile[]> {
  return getJson<GeoFile[]>("/files");
}

/** Busca um arquivo específico pelo id. */
export async function fetchFile(id: string): Promise<GeoFile | undefined> {
  const res = await fetch(`${API_BASE_URL}/files/${id}`, { cache: "no-store" });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`Falha ao buscar arquivo: ${res.status}`);
  return res.json();
}

/** Resumo do último lote (card da sidebar). */
export function fetchBatchSummary(): Promise<BatchSummary> {
  return getJson<BatchSummary>("/batches/latest");
}

/** Contagens do subtítulo do relatório. */
export function fetchReportCounts(): Promise<{
  processados: number;
  comCoordenadas: number;
  semCoordenadas: number;
  erros: number;
}> {
  return getJson("/report/counts");
}

/** Dispara a conversão de um arquivo para PDF. */
export async function requestPdfConversion(id: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/files/${id}/convert`, {
    method: "POST",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail ?? `Falha ao converter: ${res.status}`);
  }
}

/** URL de download do arquivo original (ou da revisão PDF do mesmo projeto). */
export function downloadUrl(id: string, formato?: "pdf"): string {
  return `${API_BASE_URL}/files/${id}/download${formato ? `?formato=${formato}` : ""}`;
}

/**
 * Faz upload de um arquivo (multipart) com callback de progresso 0–100.
 * Usa XMLHttpRequest porque fetch não expõe progresso de upload.
 * O backend processa DWGs de forma síncrona: depois do envio (progress=100)
 * a resposta pode demorar alguns segundos — é a extração rodando.
 */
export function uploadFile(
  file: File,
  onProgress: (pct: number) => void,
): Promise<GeoFile> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/files`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Resposta inválida do servidor."));
        }
      } else {
        let detail = `Upload falhou: ${xhr.status}`;
        try {
          detail = JSON.parse(xhr.responseText)?.detail ?? detail;
        } catch {
          // mantém a mensagem padrão
        }
        reject(new Error(detail));
      }
    };
    xhr.onerror = () => reject(new Error("Erro de rede no upload."));

    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
