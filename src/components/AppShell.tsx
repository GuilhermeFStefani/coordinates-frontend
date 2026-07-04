"use client";

// Shell do app (variação "menu lateral"): sidebar + topbar + área de conteúdo.
// Aplica o "login gate": nenhuma tela de app renderiza sem autenticação.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { SearchProvider, useSearch } from "./search-context";
import { useAuth } from "@/lib/auth-context";
import { fetchBatchSummary } from "@/lib/api";
import type { BatchSummary } from "@/lib/types";
import styles from "./AppShell.module.css";

function TopbarConnected() {
  const { query, setQuery } = useSearch();
  return <Topbar search={query} onSearchChange={setQuery} />;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { authed, loading } = useAuth();
  const router = useRouter();
  const [batch, setBatch] = useState<BatchSummary | null>(null);

  // Login gate: redireciona para /login quando não autenticado.
  useEffect(() => {
    if (!loading && !authed) router.replace("/login");
  }, [loading, authed, router]);

  useEffect(() => {
    if (authed) fetchBatchSummary().then(setBatch).catch(() => setBatch(null));
  }, [authed]);

  // Enquanto resolve auth (ou vai redirecionar), não pisca a UI protegida.
  if (loading || !authed) {
    return (
      <div className={styles.shell}>
        <div className={styles.loading}>Carregando…</div>
      </div>
    );
  }

  return (
    <SearchProvider>
      <div className={styles.shell}>
        <Sidebar batch={batch} />
        <div className={styles.right}>
          <TopbarConnected />
          <div className={styles.main}>{children}</div>
        </div>
      </div>
    </SearchProvider>
  );
}
