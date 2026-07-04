"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { useAuth } from "@/lib/auth-context";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authed, loading, loginWithEmail, loginWithGoogle } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("guilherme@exemplo.com");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Já autenticado? Vai direto ao relatório.
  useEffect(() => {
    if (!loading && authed) router.replace("/relatorio");
  }, [loading, authed, router]);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      router.replace("/relatorio");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleLogin() {
    setSubmitting(true);
    try {
      await loginWithGoogle();
      router.replace("/relatorio");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      {/* ---- Painel de marca ---- */}
      <div className={styles.brandPanel}>
        <div className={styles.brandTop}>
          <span className={styles.brandMark}>
            <Icon name="explore" size={26} color="#fff" />
          </span>
          <span className={styles.brandName}>Cadastro Geo</span>
        </div>

        <div className={styles.brandMid}>
          <div className={styles.headline}>
            Coordenadas geográficas extraídas de DWG e PDF.
          </div>
          <div className={styles.sub}>
            Importe em lote, deixe o OCR ler carimbos e plantas, e visualize
            cada obra no mapa — com exportação para CSV/Excel.
          </div>
          <div className={styles.features}>
            <div className={styles.feature}>
              <Icon name="bolt" size={20} />
              Processamento em lote de DWG e PDF
            </div>
            <div className={styles.feature}>
              <Icon name="document_scanner" size={20} />
              OCR para carimbos e plantas georreferenciadas
            </div>
            <div className={styles.feature}>
              <Icon name="public" size={20} />
              Visualização no mapa por obra
            </div>
          </div>
        </div>

        <div className={styles.brandFoot}>
          <Icon name="shield" size={16} />
          Acesso protegido por Firebase Authentication
        </div>
      </div>

      {/* ---- Painel de formulário ---- */}
      <div className={styles.formPanel}>
        <form className={styles.form} onSubmit={handleEmailLogin}>
          <h1 className={styles.title}>Entrar</h1>
          <div className={styles.titleSub}>
            Use sua conta para acessar a operação.
          </div>

          <button
            type="button"
            className={styles.googleBtn}
            onClick={handleGoogleLogin}
            disabled={submitting}
          >
            <span className={styles.googleG} />
            Continuar com Google
          </button>

          <div className={styles.orRow}>
            <span className={styles.orLine} />
            ou
            <span className={styles.orLine} />
          </div>

          <label className={styles.label} htmlFor="email">
            E-mail
          </label>
          <div className={styles.inputRow}>
            <Icon name="mail" size={18} color="var(--muted)" />
            <input
              id="email"
              type="email"
              className={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@empresa.com.br"
              autoComplete="email"
            />
          </div>

          <label className={`${styles.label} ${styles.labelGap}`} htmlFor="password">
            Senha
          </label>
          <div className={styles.inputRow}>
            <Icon name="lock" size={18} color="var(--muted)" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              autoComplete="current-password"
            />
            <button
              type="button"
              className={styles.eyeBtn}
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
            >
              <Icon name={showPassword ? "visibility" : "visibility_off"} size={18} />
            </button>
          </div>

          <div className={styles.forgotRow}>
            <button type="button" className={styles.forgot}>
              Esqueci a senha
            </button>
          </div>

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? "Entrando…" : "Entrar"}
          </button>

          <div className={styles.footNote}>
            Acesso restrito à equipe de operação.
          </div>
        </form>
      </div>
    </div>
  );
}
