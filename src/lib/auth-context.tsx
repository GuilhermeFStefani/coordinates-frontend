"use client";

// ==========================================================================
// Autenticação — abstração de login/logout com "login gate".
//
// Implementação atual: MOCK persistido em localStorage. A superfície pública
// (`useAuth()`) foi desenhada para casar com o Firebase Auth, então ao
// integrar basta trocar o corpo de `login`/`logout` e o efeito de
// bootstrap por `onAuthStateChanged` — os componentes não mudam.
// Ver comentários "FIREBASE:" abaixo.
// ==========================================================================

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CurrentUser } from "./types";

interface AuthContextValue {
  user: CurrentUser | null;
  authed: boolean;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "cadastrogeo.auth";

// Usuário de exemplo do protótipo.
const DEMO_USER: CurrentUser = {
  name: "Guilherme",
  email: "guilherme@exemplo.com",
  initial: "G",
};

function userFromEmail(email: string): CurrentUser {
  const namePart = email.split("@")[0] || "Usuário";
  const name = namePart.charAt(0).toUpperCase() + namePart.slice(1);
  return { name, email, initial: name.charAt(0).toUpperCase() };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Bootstrap: restaura a sessão persistida.
  // FIREBASE: substituir por `onAuthStateChanged(auth, (u) => { ... })`.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignora storage indisponível
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = useCallback((u: CurrentUser | null) => {
    setUser(u);
    try {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
  }, []);

  // FIREBASE: `signInWithPopup(auth, new GoogleAuthProvider())`.
  const loginWithGoogle = useCallback(async () => {
    persist(DEMO_USER);
  }, [persist]);

  // FIREBASE: `signInWithEmailAndPassword(auth, email, password)`.
  const loginWithEmail = useCallback(
    async (email: string, _password: string) => {
      persist(email ? userFromEmail(email) : DEMO_USER);
    },
    [persist],
  );

  // FIREBASE: `signOut(auth)`.
  const logout = useCallback(() => {
    persist(null);
  }, [persist]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authed: !!user,
      loading,
      loginWithGoogle,
      loginWithEmail,
      logout,
    }),
    [user, loading, loginWithGoogle, loginWithEmail, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return ctx;
}
