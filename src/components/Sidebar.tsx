"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "./Icon";
import { NAV_ITEMS } from "./nav";
import { useAuth } from "@/lib/auth-context";
import type { BatchSummary } from "@/lib/types";
import { formatShortDateTime } from "@/lib/format";
import styles from "./Sidebar.module.css";

export function Sidebar({ batch }: { batch: BatchSummary | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandMark}>
          <Icon name="explore" size={21} color="#fff" />
        </span>
        <div>
          <div className={styles.brandTitle}>Cadastro Geo</div>
          <div className={styles.brandSub}>Extração de coordenadas</div>
        </div>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem}${active ? ` ${styles.navItemActive}` : ""}`}
            >
              <Icon name={item.icon} size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.divider} />

      <div className={styles.batchSection}>
        <div className={styles.batchLabel}>Último lote</div>
        <div className={styles.batchCard}>
          <div className={styles.batchHead}>
            <span className={styles.batchDate}>
              {batch ? formatShortDateTime(batch.processedAt) : "—"}
            </span>
            {batch?.done && (
              <span className={styles.batchStatus}>
                <Icon name="check_circle" size={14} />
                Concluído
              </span>
            )}
          </div>
          <div className={styles.batchRows}>
            <div className={styles.batchRow}>
              <span className={styles.batchRowKey}>Arquivos</span>
              <span className={styles.batchRowVal}>{batch?.total ?? "—"}</span>
            </div>
            <div className={styles.batchRow}>
              <span className={styles.batchRowKey}>Com coordenadas</span>
              <span className={styles.batchRowVal}>
                {batch?.withCoords ?? "—"}
              </span>
            </div>
            <div className={styles.batchRow}>
              <span className={styles.batchRowKey}>Sem coords / erro</span>
              <span className={styles.batchRowVal}>
                {batch?.withoutOrError ?? "—"}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.userFoot}>
        <span className={styles.avatar}>{user?.initial ?? "?"}</span>
        <div className={styles.userInfo}>
          <div className={styles.userName}>{user?.name ?? "—"}</div>
          <div className={styles.userEmail}>{user?.email ?? ""}</div>
        </div>
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          aria-label="Sair"
          title="Sair"
        >
          <Icon name="logout" size={19} />
        </button>
      </div>
    </aside>
  );
}
