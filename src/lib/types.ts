// ==========================================================================
// Modelo de domínio — alinhado à seção "State Management" do handoff.
// Estes tipos são o contrato entre o frontend e o backend que será
// integrado depois. Mantê-los estáveis facilita trocar o mock por HTTP real.
// ==========================================================================

export type FileType = "dwg" | "pdf";

export type Zona = "urbano" | "rural" | null;

export type Metodo = "DWG" | "OCR";

export type Status = "sucesso" | "sem_coords" | "erro";

/** Estado da conversão para PDF, por arquivo. */
export type PdfConversion =
  | "gerado" // PDF já foi gerado
  | "original" // o arquivo já é um PDF
  | "converter" // pode ser convertido (botão)
  | "gerando" // conversão em andamento (usa conversionProgress)
  | "falhou" // conversão falhou (re-tentável)
  | null; // não aplicável

/** Um vértice/coordenada extraída (lat, lng). */
export interface Coord {
  id: string; // ex.: "V01"
  lat: number;
  lng: number;
}

/**
 * Outra revisão do mesmo PEP. O relatório e o mapa mostram apenas a revisão
 * canônica de cada obra — sem isto as demais sumiriam da interface.
 */
export interface Revisao {
  id: string;
  name: string;
  type: FileType;
  processedAt: string; // ISO
  totalVertices: number;
}

/** Arquivo processado exibido no relatório. */
export interface GeoFile {
  id: string;
  name: string;
  type: FileType;
  obra: string;
  coords: Coord[];
  zona: Zona;
  metodo: Metodo;
  status: Status;
  pdfConversion: PdfConversion;
  conversionProgress?: number; // 0–100, quando pdfConversion === "gerando"
  datum: string; // ex.: "SIRGAS 2000"
  processedAt: string; // ISO string
  totalVertices?: number; // total real (pode exceder coords carregadas)
  revisoes?: Revisao[]; // demais revisões do mesmo PEP
}

/** Item da fila de upload na tela Importar. */
export interface UploadItem {
  id: string;
  name: string;
  type: FileType;
  sizeMB: number;
  progress: number; // 0–100
  status: "pending" | "uploading" | "ocr" | "done" | "error";
}

/** Usuário autenticado. */
export interface CurrentUser {
  name: string;
  email: string;
  initial: string;
}

/** Resumo do último lote (card da sidebar). */
export interface BatchSummary {
  processedAt: string; // ISO
  total: number;
  withCoords: number;
  withoutOrError: number;
  done: boolean;
}

export type ScreenKey = "importar" | "relatorio" | "mapa";
