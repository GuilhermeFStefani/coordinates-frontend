// ==========================================================================
// Dados mock — reproduzem exatamente os exemplos do protótipo de design.
// Servem enquanto o backend não está integrado. Ao ligar o backend real,
// a camada `api.ts` deixa de importar daqui e passa a chamar HTTP.
// ==========================================================================

import type { BatchSummary, GeoFile, UploadItem } from "./types";

// Gera uma lista de vértices sintéticos ao redor de um ponto base.
function makeVertices(baseLat: number, baseLng: number, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: `V${String(i + 1).padStart(2, "0")}`,
    lat: +(baseLat + (i % 7) * 0.00009).toFixed(6),
    lng: +(baseLng + (i % 5) * 0.00012).toFixed(6),
  }));
}

export const MOCK_FILES: GeoFile[] = [
  {
    id: "f1",
    name: "PLANTA_GERAL_R03.dwg",
    type: "dwg",
    obra: "Loteamento Vale Verde",
    coords: makeVertices(-23.55052, -46.633308, 42),
    zona: "urbano",
    metodo: "DWG",
    status: "sucesso",
    pdfConversion: "gerado",
    datum: "SIRGAS 2000",
    processedAt: "2026-07-02T14:32:00",
    totalVertices: 42,
  },
  {
    id: "f2",
    name: "LEVANTAMENTO_TOPO.pdf",
    type: "pdf",
    obra: "Rodovia BR-101 km45",
    coords: makeVertices(-27.5935, -48.55854, 12),
    zona: "rural",
    metodo: "OCR",
    status: "sucesso",
    pdfConversion: "original",
    datum: "SIRGAS 2000",
    processedAt: "2026-07-02T14:30:00",
    totalVertices: 12,
  },
  {
    id: "f3",
    name: "QUADRA_07_R01.dwg",
    type: "dwg",
    obra: "Residencial Alto da Serra",
    coords: makeVertices(-19.9173, -43.9346, 28),
    zona: "urbano",
    metodo: "DWG",
    status: "sucesso",
    pdfConversion: "converter",
    datum: "SIRGAS 2000",
    processedAt: "2026-07-02T14:29:00",
    totalVertices: 28,
  },
  {
    id: "f4",
    name: "PLANTA_SETOR_B.dwg",
    type: "dwg",
    obra: "Distrito Industrial Leste",
    coords: makeVertices(-25.4289, -49.2671, 34),
    zona: "rural",
    metodo: "DWG",
    status: "sucesso",
    pdfConversion: "gerando",
    conversionProgress: 42,
    datum: "SIRGAS 2000",
    processedAt: "2026-07-02T14:27:00",
    totalVertices: 34,
  },
  {
    id: "f5",
    name: "DOC_SEM_GEO.pdf",
    type: "pdf",
    obra: "Gleba Santa Rita",
    coords: [],
    zona: null,
    metodo: "OCR",
    status: "sem_coords",
    pdfConversion: null,
    datum: "—",
    processedAt: "2026-07-02T14:25:00",
    totalVertices: 0,
  },
  {
    id: "f6",
    name: "IMPLANTACAO_V2.dwg",
    type: "dwg",
    obra: "Parque Linear Sul",
    coords: [],
    zona: null,
    metodo: "DWG",
    status: "erro",
    pdfConversion: "falhou",
    datum: "—",
    processedAt: "2026-07-02T14:22:00",
    totalVertices: 0,
  },
];

export const MOCK_BATCH_SUMMARY: BatchSummary = {
  processedAt: "2026-07-02T14:28:00",
  total: 128,
  withCoords: 112,
  withoutOrError: 16,
  done: true,
};

/** Contagens exibidas no subtítulo do relatório (do protótipo). */
export const MOCK_REPORT_COUNTS = {
  processados: 128,
  comCoordenadas: 112,
  semCoordenadas: 9,
  erros: 7,
};

export const MOCK_UPLOAD_QUEUE: UploadItem[] = [
  {
    id: "u1",
    name: "PLANTA_GERAL_R03.dwg",
    type: "dwg",
    sizeMB: 4.2,
    progress: 100,
    status: "done",
  },
  {
    id: "u2",
    name: "QUADRA_07_R01.dwg",
    type: "dwg",
    sizeMB: 3.6,
    progress: 100,
    status: "done",
  },
  {
    id: "u3",
    name: "MEMORIAL_DESCRITIVO.pdf",
    type: "pdf",
    sizeMB: 1.1,
    progress: 64,
    status: "ocr",
  },
  {
    id: "u4",
    name: "CARIMBO_TOPO_R2.pdf",
    type: "pdf",
    sizeMB: 0.8,
    progress: 28,
    status: "ocr",
  },
];
