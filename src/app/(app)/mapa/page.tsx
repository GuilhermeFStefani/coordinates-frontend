"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Icon } from "@/components/Icon";
import type { MapPoint } from "@/components/MapView";
import { fetchAllFiles } from "@/lib/api";
import type { GeoFile } from "@/lib/types";
import styles from "./mapa.module.css";

// Leaflet só roda no cliente.
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div className={styles.emptyMap}>Carregando mapa…</div>,
});

/** Ponto enriquecido com metadados para a lista e o card. */
interface RichPoint extends MapPoint {
  fileName: string;
  metodo: string;
}

function MapaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [files, setFiles] = useState<GeoFile[]>([]);
  const [obra, setObra] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    // Sem paginação: o seletor precisa de todas as obras de uma vez.
    fetchAllFiles().then((f) => {
      setFiles(f);
      // Pré-seleciona a obra do arquivo vindo do drawer (?file=id).
      const fileId = searchParams.get("file");
      const fromFile = fileId ? f.find((x) => x.id === fileId) : undefined;
      const withCoords = f.filter((x) => x.coords.length > 0);
      const initialObra =
        fromFile && fromFile.coords.length > 0
          ? fromFile.obra
          : withCoords[0]?.obra ?? null;
      setObra(initialObra);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Obras disponíveis (apenas as que têm pontos).
  const obras = useMemo(() => {
    const set = new Map<string, number>();
    files.forEach((f) => {
      if (f.coords.length > 0) {
        set.set(f.obra, (set.get(f.obra) ?? 0) + f.coords.length);
      }
    });
    return Array.from(set.entries()).map(([name, count]) => ({ name, count }));
  }, [files]);

  // Pontos da obra selecionada (flatten das coordenadas dos seus arquivos).
  const points = useMemo<RichPoint[]>(() => {
    if (!obra) return [];
    const out: RichPoint[] = [];
    files
      .filter((f) => f.obra === obra && f.coords.length > 0)
      .forEach((f) => {
        f.coords.forEach((c) => {
          out.push({
            id: `${f.id}:${c.id}`,
            lat: c.lat,
            lng: c.lng,
            zona: f.zona,
            label: `${f.name} · ${c.id}`,
            fileName: f.name,
            metodo: f.metodo === "DWG" ? "DWG nativo" : "OCR",
          });
        });
      });
    return out;
  }, [files, obra]);

  // Garante um ponto selecionado válido ao trocar de obra.
  useEffect(() => {
    if (points.length === 0) {
      setSelectedId(null);
    } else if (!points.some((p) => p.id === selectedId)) {
      setSelectedId(points[0].id);
    }
  }, [points, selectedId]);

  const selected = points.find((p) => p.id === selectedId) ?? null;
  const selectedIndex = points.findIndex((p) => p.id === selectedId);
  const currentObra = obras.find((o) => o.name === obra);
  const zona = selected?.zona ?? null;

  const zonaStyle = (z: RichPoint["zona"]) =>
    z === "rural"
      ? { background: "var(--warning-bg)", color: "var(--warning)" }
      : { background: "var(--success-bg)", color: "var(--success)" };

  function copyCoord() {
    if (selected) {
      navigator.clipboard
        ?.writeText(`${selected.lat.toFixed(6)}, ${selected.lng.toFixed(6)}`)
        .catch(() => {});
    }
  }

  return (
    <div className={styles.page}>
      {/* Barra de seleção */}
      <div className={styles.selectorBar}>
        <div className={styles.obraSelect}>
          <Icon name="travel_explore" size={20} color="var(--primary)" />
          <span className={styles.obraName}>{obra ?? "Selecione uma obra"}</span>
          {currentObra && (
            <span className={styles.obraCount}>· {currentObra.count} pontos</span>
          )}
          <Icon
            name="expand_more"
            size={20}
            color="var(--muted)"
            style={{ marginLeft: "auto" }}
          />
          <select
            className={styles.obraSelectNative}
            value={obra ?? ""}
            onChange={(e) => setObra(e.target.value)}
            aria-label="Selecionar obra"
          >
            {obras.map((o) => (
              <option key={o.name} value={o.name}>
                {o.name} · {o.count} pontos
              </option>
            ))}
          </select>
        </div>

        {zona && (
          <span className={styles.zonaChip} style={zonaStyle(zona)}>
            {zona === "rural" ? "Rural" : "Urbano"}
          </span>
        )}

        <div className={styles.readout}>
          <Icon name="my_location" size={18} color="var(--primary)" />
          {selected
            ? `${selected.lat.toFixed(6)}, ${selected.lng.toFixed(6)}`
            : "—"}
        </div>
      </div>

      {/* Corpo */}
      <div className={styles.body}>
        {/* Lista de pontos */}
        <div className={styles.pointsPanel}>
          <div className={styles.pointsHead}>
            <span className={styles.pointsTitle}>Pontos da obra</span>
            <span className={styles.pointsCount}>{points.length}</span>
          </div>
          <div className={styles.pointsList}>
            {points.map((p, i) => {
              const active = p.id === selectedId;
              return (
                <button
                  key={p.id}
                  className={`${styles.pointItem}${active ? ` ${styles.pointItemActive}` : ""}`}
                  onClick={() => setSelectedId(p.id)}
                >
                  <span
                    className={`${styles.pointIndex}${
                      active
                        ? ` ${styles.pointIndexActive}`
                        : p.zona === "rural"
                          ? ` ${styles.pointIndexRural}`
                          : ""
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={styles.pointBody}>
                    <span className={styles.pointCoord}>
                      {p.lat.toFixed(6)}, {p.lng.toFixed(6)}
                    </span>
                    <span className={styles.pointMeta}>
                      {p.fileName} · {p.metodo.startsWith("DWG") ? "DWG" : "OCR"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mapa */}
        <div className={styles.mapArea}>
          {points.length > 0 ? (
            <MapView
              points={points}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          ) : (
            <div className={styles.emptyMap}>
              Nenhum ponto para exibir nesta obra.
            </div>
          )}

          {/* Card flutuante do ponto selecionado */}
          {selected && (
            <div className={styles.readCard}>
              <div className={styles.readCardHead}>
                <span className={styles.readCardLabel}>
                  Ponto {String(selectedIndex + 1).padStart(2, "0")} ·
                  selecionado
                </span>
                {zona && (
                  <span className={styles.readCardZona} style={zonaStyle(zona)}>
                    {zona === "rural" ? "Rural" : "Urbano"}
                  </span>
                )}
              </div>
              <div className={styles.readCardCoord}>
                {selected.lat.toFixed(6)}
              </div>
              <div className={styles.readCardCoord}>
                {selected.lng.toFixed(6)}
              </div>
              <div className={styles.readCardDesc}>
                {selected.fileName} · {selected.metodo}
              </div>
              <div className={styles.readCardActions}>
                <button
                  className={`${styles.readCardBtn} ${styles.readCardBtnPrimary}`}
                  onClick={copyCoord}
                >
                  <Icon name="content_copy" size={15} />
                  Copiar
                </button>
                <button
                  className={`${styles.readCardBtn} ${styles.readCardBtnSecondary}`}
                  onClick={() => router.push("/relatorio")}
                >
                  <Icon name="description" size={15} />
                  Detalhe
                </button>
              </div>
            </div>
          )}

          {points.length > 0 && (
            <div className={styles.scale}>SIRGAS 2000</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MapaPage() {
  return (
    <Suspense fallback={<div className={styles.emptyMap}>Carregando…</div>}>
      <MapaContent />
    </Suspense>
  );
}
