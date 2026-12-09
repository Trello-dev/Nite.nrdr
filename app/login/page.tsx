"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next") || "/";
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", next.startsWith("/") && !next.startsWith("//") ? next : "/");
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callback.toString(), queryParams: { access_type: "offline", prompt: "consent" } }
      });
      if (error) throw error;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível iniciar o login.");
      setLoading(false);
    }
  }

  return <main className="login-shell">
    <section className="login-card">
      <div className="login-mark">NITE<span>.NRDR</span></div>
      <span className="login-kicker">FORTNITE DATABASE</span>
      <h1>Acesso administrativo.</h1>
      <p>Entre com a conta Google autorizada para gerenciar a biblioteca. A navegação e os downloads públicos não exigem login.</p>
      <button className="google-button" onClick={signIn} disabled={loading}>
        <span className="google-g">G</span>{loading ? "Conectando..." : "Continuar com Google"}
      </button>
      {error && <p className="login-error">{error}</p>}
      <small>Ao continuar, você concorda em usar a plataforma de forma responsável.</small>
      <a href="/" className="login-back">NITE.NRDR · Criado por TrelloNRDR</a>
    </section>
  </main>;
}
