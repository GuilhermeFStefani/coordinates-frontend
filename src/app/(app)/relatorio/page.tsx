"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { DetailDrawer } from "@/components/DetailDrawer";
import { useSearch } from "@/components/search-context";
import {
  fetchFiles,
  fetchReportCounts,
  requestPdfConversion,
} from "@/lib/api";
import type { GeoFile } from "@/lib/types";
import { fileIcon, formatCoord, STATUS_META, zonaLabel } from "@/lib/format";
import { exportFilesToCsv } from "@/lib/export-csv";
import styles from "./relatorio.module.css";

interface Counts {
  processados: number;
  comCoordenadas: number;
  semCoordenadas: number;
  erros: number;
}

export default function RelatorioPage() {
  const { query } = useSearch();
  const [files, setFiles] = useState<GeoFile[]>([]);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Intervalos de simulação de conversão (limpos no unmount).
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  useEffect(() => {
    Promise.all([fetchFiles(), fetchReportCounts()])
      .then(([f, c]) => {
        setFiles(f);
        setCounts(c);
        // Seleciona a primeira linha por padrão (drawer aberto, como no design).
        setSelectedId((prev) => prev ?? f[0]?.id ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.values(t).forEach(clearInterval);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => {
      const coordText = f.coords.map(formatCoord).join(" ");
      return (
        f.name.toLowerCase().includes(q) ||
        f.obra.toLowerCase().includes(q) ||
        coordText.includes(q)
      );
    });
  }, [files, query]);

  const selected = files.find((f) => f.id === selectedId) ?? null;

  function updateFile(id: string, patch: Partial<GeoFile>) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }

  function startConversion(id: string) {
    updateFile(id, { pdfConversion: "gerando", conversionProgress: 0 });
    requestPdfConversion(id).catch(() => {});
    // Simula progresso incremental até concluir.
    if (timers.current[id]) clearInterval(timers.current[id]);
    timers.current[id] = setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== id) return f;
          const next = Math.min(100, (f.conversionProgress ?? 0) + 11);
          if (next >= 100) {
            clearInterval(timers.current[id]);
            delete timers.current[id];
            return { ...f, pdfConversion: "gerado", conversionProgress: 100 };
          }
          return { ...f, conversionProgress: next };
        }),
      );
    }, 500);
  }

  const subtitle = counts
    ? `${counts.processados} arquivos processados · ${counts.comCoordenadas} com coordenadas · ${counts.semCoordenadas} sem coordenadas · ${counts.erros} erros`
    : "Carregando…";

  return (
    <div className={styles.page}>
      <div className={styles.main}>
        {/* Barra de ações */}
        <div className={styles.actionBar}>
          <div>
            <h1 className={styles.title}>Relatório de extração</h1>
            <div className={styles.subtitle}>{subtitle}</div>
          </div>
          <div className={styles.actions}>
            <button className={styles.btnSecondary}>
              <Icon name="picture_as_pdf" size={18} />
              Gerar PDFs do lote
            </button>
            <button className={styles.btnSecondary}>
              <Icon name="filter_list" size={18} />
              Filtros
            </button>
            <button
              className={styles.btnPrimary}
              onClick={() => exportFilesToCsv(filtered)}
            >
              <Icon name="download" size={18} />
              Exportar CSV / Excel
            </button>
          </div>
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
              Nenhum arquivo corresponde à busca.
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

        {/* Paginação (estática — reflete o lote de exemplo) */}
        <div className={styles.pagination}>
          <span>
            Mostrando 1–{filtered.length} de {counts?.processados ?? filtered.length}{" "}
            arquivos
          </span>
          <div className={styles.pager}>
            <button className={styles.pagerBtn} disabled aria-label="Anterior">
              <Icon name="chevron_left" size={19} />
            </button>
            <button className={`${styles.pageNum} ${styles.pageNumActive}`}>
              1
            </button>
            <button className={styles.pageNum}>2</button>
            <button className={styles.pageNum}>3</button>
            <span className={styles.ellipsis}>…</span>
            <button className={styles.pageNum}>22</button>
            <button className={styles.pagerBtn} aria-label="Próxima">
              <Icon name="chevron_right" size={19} />
            </button>
          </div>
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
