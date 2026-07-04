"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import type { UploadItem } from "@/lib/types";
import { fileIcon } from "@/lib/format";
import styles from "./importar.module.css";

const ACCEPT = ".dwg,.pdf";

function detectType(name: string): "dwg" | "pdf" {
  return name.toLowerCase().endsWith(".dwg") ? "dwg" : "pdf";
}

function stateLabel(item: UploadItem) {
  switch (item.status) {
    case "done":
      return { text: "Concluído", icon: "check_circle", color: "var(--success)" };
    case "ocr":
      return {
        text: `OCR ${item.progress}%`,
        icon: "document_scanner",
        color: "var(--primary)",
      };
    case "error":
      return { text: "Erro", icon: "error", color: "var(--danger)" };
    default:
      return {
        text: `${item.progress}%`,
        icon: "sync",
        color: "var(--primary)",
      };
  }
}

export default function ImportarPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<UploadItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});
  const redirected = useRef(false);

  // Anima o progresso de um item até concluir (simula upload + OCR).
  const processItem = useCallback((id: string) => {
    timers.current[id] = setInterval(() => {
      setQueue((prev) =>
        prev.map((it) => {
          if (it.id !== id) return it;
          const next = Math.min(100, it.progress + 9);
          const status: UploadItem["status"] =
            next >= 100 ? "done" : it.type === "pdf" ? "ocr" : "uploading";
          if (next >= 100) {
            clearInterval(timers.current[id]);
            delete timers.current[id];
          }
          return { ...it, progress: next, status };
        }),
      );
    }, 350);
  }, []);

  function addFiles(fileList: FileList | File[]) {
    const arr = Array.from(fileList).filter((f) =>
      /\.(dwg|pdf)$/i.test(f.name),
    );
    if (arr.length === 0) return;
    const items: UploadItem[] = arr.map((f, i) => ({
      id: `${Date.now()}-${i}`,
      name: f.name,
      type: detectType(f.name),
      sizeMB: +(f.size / (1024 * 1024)).toFixed(1),
      progress: 0,
      status: "uploading",
    }));
    setQueue((prev) => [...prev, ...items]);
    items.forEach((it) => processItem(it.id));
  }

  // Redireciona ao relatório quando o lote termina (sucesso ou erro).
  useEffect(() => {
    if (redirected.current) return;
    if (
      queue.length > 0 &&
      queue.every((it) => it.status === "done" || it.status === "error")
    ) {
      redirected.current = true;
      const t = setTimeout(() => router.push("/relatorio"), 1200);
      return () => clearTimeout(t);
    }
  }, [queue, router]);

  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearInterval);
  }, []);

  const doneCount = queue.filter((it) => it.status === "done").length;
  const processingCount = queue.length - doneCount;

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    addFiles(e.dataTransfer.files);
  }

  return (
    <div className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Importar arquivos</h1>
        <div className={styles.subtitle}>
          DWG e PDF · processamento em lote · ao concluir você é levado ao
          relatório.
        </div>

        {/* Dropzone */}
        <div
          className={`${styles.dropzone}${dragActive ? ` ${styles.dropzoneActive}` : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
        >
          <Icon name="cloud_upload" size={56} color="var(--primary)" />
          <div className={styles.dropTitle}>Arraste os arquivos aqui</div>
          <div className={styles.dropSub}>
            ou clique para selecionar · .dwg .pdf · até 200 MB por arquivo
          </div>
          <button
            type="button"
            className={styles.dropBtn}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Selecionar arquivos
          </button>
          <input
            ref={inputRef}
            type="file"
            className={styles.hiddenInput}
            accept={ACCEPT}
            multiple
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {/* Fila */}
        {queue.length > 0 && (
          <>
            <div className={styles.queueHead}>
              <div className={styles.queueLabel}>
                Na fila · {queue.length}{" "}
                {queue.length === 1 ? "arquivo" : "arquivos"}
              </div>
              <div className={styles.queueMeta}>
                {doneCount} concluídos · {processingCount} processando
              </div>
            </div>

            <div className={styles.queue}>
              {queue.map((it) => {
                const st = stateLabel(it);
                return (
                  <div key={it.id} className={styles.item}>
                    <Icon
                      name={fileIcon(it.type)}
                      size={22}
                      color={it.type === "pdf" ? "var(--danger)" : "var(--primary)"}
                    />
                    <span className={styles.itemName}>{it.name}</span>
                    <span className={styles.itemSize}>{it.sizeMB} MB</span>
                    <div className={styles.itemTrack}>
                      <span
                        className={styles.itemFill}
                        style={{
                          width: `${it.progress}%`,
                          background:
                            it.status === "done"
                              ? "var(--success)"
                              : "var(--primary)",
                        }}
                      />
                    </div>
                    <span className={styles.itemState} style={{ color: st.color }}>
                      <Icon name={st.icon} size={16} />
                      {st.text}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className={styles.banner}>
              <div className={styles.bannerText}>
                <Icon name="info" size={22} />
                Quando o lote terminar, você é levado automaticamente ao
                relatório.
              </div>
              <button
                className={styles.bannerBtn}
                onClick={() => router.push("/relatorio")}
              >
                Ver relatório
                <Icon name="arrow_forward" size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
