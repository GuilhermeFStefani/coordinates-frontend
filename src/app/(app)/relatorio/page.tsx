"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { DetailDrawer } from "@/components/DetailDrawer";
import { useSearch } from "@/components/search-context";
import { exportUrl, fetchFiles, requestPdfConversion } from "@/lib/api";
import type { FileType, GeoFile, Status } from "@/lib/types";
import { fileIcon, formatCoord, STATUS_META, zonaLabel } from "@/lib/format";
import styles from "./relatorio.module.css";

const PAGE_SIZE = 25;

export default function RelatorioPage() {
  const { query } = useSearch();
  const [files, setFiles] = useState<GeoFile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<Status | "">("");
  const [zona, setZona] = useState<"urbano" | "rural" | "">("");
  const [tipo, setTipo] = useState<FileType | "">("");
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // A busca do topo agora vai ao backend; esperar a digitação parar evita
  // uma requisição por tecla.
  const [buscaAplicada, setBuscaAplicada] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setBuscaAplicada(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  // Qualquer mudança de filtro volta para a primeira página — senão o usuário
  // pode ficar numa página que deixou de existir depois de filtrar.
  useEffect(() => {
    setPage(1);
  }, [buscaAplicada, status, zona, tipo]);

  const filtros = useMemo(
    () => ({ q: buscaAplicada, status, zona, tipo, page, pageSize: PAGE_SIZE }),
    [buscaAplicada, status, zona, tipo, page],
  );

  useEffect(() => {
    let cancelado = false;
    setLoading(true);
    fetchFiles(filtros)
      .then((resp) => {
        // Descarta resposta de um filtro já substituído (evita piscar dados velhos).
        if (cancelado) return;
        setFiles(resp.results);
        setTotal(resp.count);
        setSelectedId((prev) =>
          prev && resp.results.some((f) => f.id === prev)
            ? prev
            : (resp.results[0]?.id ?? null),
        );
      })
      .finally(() => {
        if (!cancelado) setLoading(false);
      });
    return () => {
      cancelado = true;
    };
  }, [filtros]);

  const filtrosAtivos = Boolean(buscaAplicada || status || zona || tipo);
  const totalPaginas = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = files;

  function limparFiltros() {
    setStatus("");
    setZona("");
    setTipo("");
  }

  const selected = files.find((f) => f.id === selectedId) ?? null;

  function updateFile(id: string, patch: Partial<GeoFile>) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  // Conversão real: reflete a resposta do backend, sem progresso simulado.
  function startConversion(id: string) {
    updateFile(id, { pdfConversion: "gerando", conversionProgress: undefined });
    requestPdfConversion(id)
      .then(() => updateFile(id, { pdfConversion: "gerado" }))
      .catch((err) => {
        updateFile(id, { pdfConversion: "falhou" });
        console.error("Conversão falhou:", err);
      });
  }

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Barra de ações */}
        <div className={styles.actionBar}>
          <div>
            <h1 className={styles.title}>Relatório de extração</h1>
          </div>
          <div className={styles.actions}>
            <button
              className={styles.btnPrimary}
              onClick={() => window.open(exportUrl(filtros, "xlsx"), "_blank")}
              disabled={total === 0}
              title="Exporta todas as obras que correspondem aos filtros, não só esta página"
            >
              <Icon name="download" size={18} />
              Exportar Excel
            </button>
            <button
              className={styles.btnGhost}
              onClick={() => window.open(exportUrl(filtros, "csv"), "_blank")}
              disabled={total === 0}
            >
              CSV
            </button>
          </div>
        </div>

        {/* Filtros — aplicados no backend */}
        <div className={styles.filterBar}>
          <Icon name="filter_list" size={18} color="var(--muted)" />
          <select
            className={styles.filterSelect}
            value={status}
            onChange={(e) => setStatus(e.target.value as Status | "")}
            aria-label="Filtrar por status"
          >
            <option value="">Todos os status</option>
            <option value="sucesso">Sucesso</option>
            <option value="sem_coords">Sem coordenadas</option>
            <option value="erro">Erro</option>
          </select>

          <select
            className={styles.filterSelect}
            value={zona}
            onChange={(e) => setZona(e.target.value as "urbano" | "rural" | "")}
            aria-label="Filtrar por zona"
          >
            <option value="">Todas as zonas</option>
            <option value="urbano">Urbano</option>
            <option value="rural">Rural</option>
          </select>

          <select
            className={styles.filterSelect}
            value={tipo}
            onChange={(e) => setTipo(e.target.value as FileType | "")}
            aria-label="Filtrar por tipo de arquivo"
          >
            <option value="">Todos os tipos</option>
            <option value="dwg">DWG</option>
            <option value="pdf">PDF</option>
          </select>

          {filtrosAtivos && (
            <button className={styles.filterClear} onClick={limparFiltros}>
              <Icon name="close" size={15} />
              Limpar
            </button>
          )}

          <span className={styles.filterCount}>
            {total} {total === 1 ? "obra" : "obras"}
          </span>
        </div>

        {/* Tabela */}
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Arquivo</span>
            <span>Obra</span>
            <span>Coordenadas</span>
            <span>Zona</span>
            <span>Método</span>
            <span>Status</span>
            <span>Conversão PDF</span>
            <span />
          </div>

          {loading ? (
            <div className={styles.stateBox}>Carregando arquivos…</div>
          ) : filtered.length === 0 ? (
            <div className={styles.stateBox}>
              {filtrosAtivos
                ? "Nenhuma obra corresponde aos filtros."
                : "Nenhuma obra processada ainda."}
            </div>
          ) : (
            filtered.map((f) => (
              <ReportRow
                key={f.id}
                file={f}
                selected={f.id === selectedId}
                onSelect={() => setSelectedId(f.id)}
                onConvert={() => startConversion(f.id)}
              />
            ))
          )}
        </div>

        {/* Paginação */}
        <div className={styles.pagination}>
          <span>
            {total === 0
              ? "Nenhuma obra"
              : `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, total)} de ${total}`}
          </span>
          {totalPaginas > 1 && (
            <span className={styles.pager}>
              <button
                className={styles.pagerBtn}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                aria-label="Página anterior"
              >
                <Icon name="chevron_left" size={18} />
              </button>
              <span className={styles.pageInfo}>
                {page} / {totalPaginas}
              </span>
              <button
                className={styles.pagerBtn}
                onClick={() => setPage((p) => Math.min(totalPaginas, p + 1))}
                disabled={page >= totalPaginas}
                aria-label="Próxima página"
              >
                <Icon name="chevron_right" size={18} />
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Drawer de detalhe */}
      {selected && (
        <DetailDrawer file={selected} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

function ReportRow({
  file,
  selected,
  onSelect,
  onConvert,
}: {
  file: GeoFile;
  selected: boolean;
  onSelect: () => void;
  onConvert: () => void;
}) {
  const status = STATUS_META[file.status];
  const firstCoord = file.coords[0];

  return (
    <div
      className={`${styles.row} ${styles.bodyRow}${selected ? ` ${styles.bodyRowSelected}` : ""}`}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter") onSelect();
      }}
    >
      <span className={styles.fileCell}>
        <Icon
          name={fileIcon(file.type)}
          size={20}
          color="var(--muted)"
          style={{ flexShrink: 0 }}
        />
        <span className={styles.fileName}>{file.name}</span>
      </span>

      <span>{file.obra}</span>

      <span>
        {firstCoord ? (
          <span className={styles.coord}>{formatCoord(firstCoord)}</span>
        ) : (
          <span className={styles.coordEmpty}>
            {file.status === "erro" ? "falha de leitura" : "nenhuma coordenada"}
          </span>
        )}
      </span>

      <span className={file.zona ? undefined : styles.faint}>
        {zonaLabel(file.zona)}
      </span>

      <span className={styles.muted}>{file.metodo}</span>

      <span className={styles.statusCell} style={{ color: "var(--text-2)" }}>
        <span className={styles.dot} style={{ background: status.color }} />
        {status.label}
      </span>

      <span onClick={(e) => e.stopPropagation()}>
        <ConversionCell file={file} onConvert={onConvert} />
      </span>

      <button className={styles.rowMenu} aria-label="Ações" onClick={(e) => e.stopPropagation()}>
        <Icon name="more_vert" size={20} />
      </button>
    </div>
  );
}

function ConversionCell({
  file,
  onConvert,
}: {
  file: GeoFile;
  onConvert: () => void;
}) {
  switch (file.pdfConversion) {
    case "gerado":
      return (
        <span className={styles.convDone}>
          <Icon name="check_circle" size={16} color="var(--success)" />
          PDF gerado
        </span>
      );
    case "original":
      return (
        <span className={styles.convOriginal}>
          <Icon name="description" size={16} />
          PDF original
        </span>
      );
    case "converter":
      return (
        <button className={styles.convBtn} onClick={onConvert}>
          <Icon name="sync" size={15} />
          Converter em PDF
        </button>
      );
    case "gerando":
      return (
        <span className={styles.convProgress}>
          <span className={styles.progressTrack}>
            <span
              className={styles.progressFill}
              style={{ width: `${file.conversionProgress ?? 0}%` }}
            />
          </span>
          <span className={styles.convPct}>
            Gerando {file.conversionProgress ?? 0}%
          </span>
        </span>
      );
    case "falhou":
      return (
        <button className={styles.convFailed} onClick={onConvert}>
          <Icon name="error" size={15} color="var(--danger)" />
          Falhou · tentar
        </button>
      );
    default:
      return <span className={styles.faint} style={{ fontSize: 12 }}>—</span>;
  }
}
