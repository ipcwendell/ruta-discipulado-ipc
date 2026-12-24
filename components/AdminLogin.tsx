"use client";

import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { createClientSupabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/formationClient";

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const supabase = createClientSupabase();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      if (!(await isAdmin())) {
        await supabase.auth.signOut({ scope: "local" });
        setError("Esta cuenta no tiene acceso administrativo.");
        return;
      }
      window.location.href = new URLSearchParams(window.location.search).get("destino") === "videos" ? "/admin/videos" : "/admin";
    } catch {
      setError("No pudimos iniciar sesion. Revisa tus credenciales y variables de entorno.");
    }
  }

  return (
    <main className="app-shell narrow center">
      <form className="survey-card" onSubmit={login}>
        <p className="eyebrow">Panel IPC</p>
        <h1>Acceso administrativo</h1>
        <label>Correo<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
        <label>Contrasena<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button"><LockKeyhole size={18} /> Entrar</button>
      </form>
    </main>
  );
}
