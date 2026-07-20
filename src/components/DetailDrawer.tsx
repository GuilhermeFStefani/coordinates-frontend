"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { downloadUrl } from "@/lib/api";
import type { GeoFile } from "@/lib/types";
import {
  fileIcon,
  formatCoord,
  formatDateTime,
  STATUS_META,
  zonaLabel,
} from "@/lib/format";
import styles from "./DetailDrawer.module.css";

const PREVIEW_COUNT = 3;

export function DetailDrawer({
  file,
  onClose,
}: {
  file: GeoFile;
  onClose: () => void;
}) {
  const router = useRouter();
  const [docTab, setDocTab] = useState<"pdf" | "dwg">(
    file.type === "pdf" ? "pdf" : "pdf",
  );
  const [expanded, setExpanded] = useState(false);

  const status = STATUS_META[file.status];
  const hasCoords = file.coords.length > 0;
  const firstCoord = file.coords[0];
  const shownCoords = expanded
    ? file.coords
    : file.coords.slice(0, PREVIEW_COUNT);
  const total = file.totalVertices ?? file.coords.length;

  function copy(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
  }

  function copyAll() {
    copy(file.coords.map(formatCoord).join("\n"));
  }

  return (
    <aside className={styles.drawer}>
      <div className={styles.header}>
        <span className={styles.headerIcon}>
          <Icon name={fileIcon(file.type)} size={22} color="var(--primary)" />
        </span>
        <div className={styles.headerInfo}>
          <div className={styles.headerName}>{file.name}</div>
          <div className={styles.headerObra}>{file.obra}</div>
        </div>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Fechar">
          <Icon name="close" size={22} />
        </button>
      </div>

      <div className={styles.body}>
        {/* Chips */}
        <div className={styles.chips}>
          <span
            className={styles.chip}
            style={{ background: status.bg, color: status.color }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: status.color,
              }}
            />
            {status.label}
          </span>
          {file.zona && (
            <span
              className={styles.chip}
              style={{
                background:
                  file.zona === "urbano"
                    ? "var(--success-bg)"
                    : "var(--warning-bg)",
                color:
                  file.zona === "urbano"
                    ? "var(--success)"
                    : "var(--warning)",
              }}
            >
              {zonaLabel(file.zona)}
            </span>
          )}
          <span className={`${styles.chip} ${styles.chipNeutral}`}>
            Método {file.metodo}
          </span>
        </div>

        {/* Toggle documento */}
        <div className={styles.toggle}>
          <button
            className={`${styles.toggleOpt}${docTab === "pdf" ? ` ${styles.toggleOptActive}` : ""}`}
            onClick={() => setDocTab("pdf")}
          >
            <Icon name="picture_as_pdf" size={15} />
            {file.pdfConversion === "original" ? "PDF original" : "PDF gerado"}
          </button>
          <button
            className={`${styles.toggleOpt}${docTab === "dwg" ? ` ${styles.toggleOptActive}` : ""}`}
            onClick={() => setDocTab("dwg")}
          >
            <Icon name="architecture" size={15} />
            DWG original
          </button>
        </div>

        {/* Preview do PDF com carimbo */}
        <div className={styles.previewWrap}>
          <div className={styles.sheet}>
            <div className={styles.sheetBar1} />
            <div className={styles.sheetBar2} />
            <div className={styles.sheetArea}>
              <span className={styles.sheetAreaLabel}>
                PLANTA — área do desenho
              </span>
            </div>
            <div className={styles.titleBlock}>
              <div className={styles.tbObra}>
                <div className={styles.tbLabel}>Obra</div>
                <div className={styles.tbObraVal}>{file.obra}</div>
              </div>
              <div className={styles.tbCoord}>
                {file.metodo === "OCR" && <div className={styles.tbTag}>OCR</div>}
                <div className={styles.tbCoordLabel}>Coordenada</div>
                {firstCoord ? (
                  <>
                    <div className={styles.tbCoordVal}>
                      {firstCoord.lat.toFixed(6)}
                    </div>
                    <div className={styles.tbCoordVal}>
                      {firstCoord.lng.toFixed(6)}
                    </div>
                  </>
                ) : (
                  <div className={styles.tbCoordVal}>—</div>
                )}
              </div>
            </div>
          </div>
          <div className={styles.zoomBar}>
            <button className={styles.zoomBtn} aria-label="Diminuir zoom">
              <Icon name="zoom_out" size={16} />
            </button>
            <span className={styles.zoomVal}>100%</span>
            <button className={styles.zoomBtn} aria-label="Aumentar zoom">
              <Icon name="zoom_in" size={16} />
            </button>
            <span className={styles.zoomSep} />
            <button className={styles.zoomBtn} aria-label="Tela cheia">
              <Icon name="open_in_full" size={16} />
            </button>
          </div>
        </div>

        {/* Coordenadas extraídas */}
        <div className={styles.section}>
          <div className={styles.sectionHead}>
            <span className={styles.sectionTitle}>
              Coordenadas extraídas{" "}
              <span className={styles.sectionTitleMuted}>
                · {total} vértices
              </span>
            </span>
            {hasCoords && (
              <button className={styles.linkBtn} onClick={copyAll}>
                Copiar tudo
              </button>
            )}
          </div>

          {hasCoords ? (
            <div className={styles.coordList}>
              {shownCoords.map((c) => (
                <div key={c.id} className={styles.coordRow}>
                  <span className={styles.coordId}>{c.id}</span>
                  <span className={styles.coordVal}>{formatCoord(c)}</span>
                  <button
                    className={styles.copyBtn}
                    onClick={() => copy(formatCoord(c))}
                    aria-label="Copiar coordenada"
                  >
                    <Icon name="content_copy" size={15} />
                  </button>
                </div>
              ))}
              {file.coords.length > PREVIEW_COUNT && (
                <button
                  className={styles.coordMore}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded
                    ? "Ver menos"
                    : `Ver todos os ${file.coords.length} vértices`}
                </button>
              )}
            </div>
          ) : (
            <div className={styles.emptyCoords}>
              {file.status === "erro"
                ? "Falha de leitura — nenhuma coordenada extraída."
                : "Nenhuma coordenada encontrada neste arquivo."}
            </div>
          )}
        </div>

        {/* Outras revisões do mesmo PEP */}
        {file.revisoes && file.revisoes.length > 0 && (
          <div className={styles.section}>
            <div className={styles.sectionHead}>
              <span className={styles.sectionTitle}>
                Outras revisões{" "}
                <span className={styles.sectionTitleMuted}>
                  · {file.revisoes.length}
                </span>
              </span>
            </div>
            <div className={styles.coordList}>
              {file.revisoes.map((r) => (
                <div key={r.id} className={styles.coordRow}>
                  <Icon
                    name={fileIcon(r.type)}
                    size={16}
                    color="var(--muted)"
                    style={{ flexShrink: 0 }}
                  />
                  <span className={styles.revisaoName} title={r.name}>
                    {r.name}
                  </span>
                  <span className={styles.revisaoMeta}>
                    {r.totalVertices > 0 ? `${r.totalVertices} vért.` : "sem coords"}
                  </span>
                  <button
                    className={styles.copyBtn}
                    onClick={() => window.open(downloadUrl(r.id), "_blank")}
                    aria-label={`Baixar ${r.name}`}
                    title="Baixar esta revisão"
                  >
                    <Icon name="download" size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadados */}
        <div className={styles.meta}>
          <div className={styles.metaRow}>
            <span className={styles.metaKey}>Método de extração</span>
            <span className={styles.metaVal}>
              {file.metodo === "DWG" ? "DWG nativo" : "OCR"}
            </span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaKey}>Datum / projeção</span>
            <span className={`${styles.metaVal} ${styles.metaValMono}`}>
              {file.datum}
            </span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaKey}>Processado em</span>
            <span className={styles.metaVal}>
              {formatDateTime(file.processedAt)}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <button
          className={styles.footBtn}
          title="Baixar arquivo original"
          onClick={() => window.open(downloadUrl(file.id), "_blank")}
        >
          <Icon name="download" size={17} />
          {file.type === "dwg" ? "DWG" : "Original"}
        </button>
        <button
          className={styles.footBtn}
          title="Baixar PDF (original ou revisão PDF do mesmo projeto)"
          onClick={() => window.open(downloadUrl(file.id, "pdf"), "_blank")}
        >
          <Icon name="picture_as_pdf" size={17} />
          PDF
        </button>
        <button
          className={`${styles.footBtn} ${styles.footBtnPrimary}`}
          onClick={() => router.push(`/mapa?file=${file.id}`)}
        >
          <Icon name="map" size={17} />
          Ver no mapa
        </button>
      </div>
    </aside>
  );
}
