"use client";

import { Icon } from "./Icon";
import { useAuth } from "@/lib/auth-context";
import styles from "./Topbar.module.css";

interface TopbarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  placeholder?: string;
}

export function Topbar({
  search,
  onSearchChange,
  placeholder = "Buscar por arquivo, obra ou coordenada…",
}: TopbarProps) {
  const { user } = useAuth();

  return (
    <header className={styles.topbar}>
      <div className={styles.search}>
        <Icon name="search" size={18} color="var(--muted)" />
        <input
          className={styles.searchInput}
          placeholder={placeholder}
          value={search ?? ""}
          onChange={(e) => onSearchChange?.(e.target.value)}
          aria-label="Buscar"
        />
        <span className={styles.kbd}>⌘K</span>
      </div>

      <div className={styles.actions}>
        <button className={styles.iconBtn} aria-label="Tema">
          <Icon name="light_mode" size={21} />
        </button>
        <button className={styles.iconBtn} aria-label="Notificações">
          <Icon name="notifications" size={21} />
        </button>
        <div className={styles.sep} />
        <button className={styles.user} aria-label="Conta">
          <span className={styles.avatar}>{user?.initial ?? "?"}</span>
          <Icon name="expand_more" size={18} color="var(--muted)" />
        </button>
      </div>
    </header>
  );
}
