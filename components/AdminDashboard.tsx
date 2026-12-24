"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileText, Inbox, LogOut, Search } from "lucide-react";
import Link from "next/link";
import { followUpStatuses, stages } from "@/config/discipleship";
import { createClientSupabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/formationClient";
import { JourneyReport, useJourneyReports } from "./JourneyAdmin";

type Assessment = {
  id: string;
  participant_name: string;
  email: string | null;
  phone: string;
  membership_status: string;
  result_stage: string;
  result_role: string;
  next_step: string;
  follow_up_status: string;
  created_at: string;
};

const recentCutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;

export function AdminDashboard({ mode = "dashboard" }: { mode?: "dashboard" | "participants" }) {
  const [rows, setRows] = useState<Assessment[]>([]);
  const { reports, failed } = useJourneyReports(rows.map(row => row.id));
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("Todas");
  const [membership, setMembership] = useState("Todos");
  const [status, setStatus] = useState("Todos");
  const [dateRange, setDateRange] = useState("Todas");
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClientSupabase();
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session || !(await isAdmin().catch(() => false))) {
        window.location.href = "/admin/login";
        return;
      }
      supabase
        .from("assessments")
        .select("id, participant_name, email, phone, membership_status, result_stage, result_role, next_step, follow_up_status, created_at")
        .order("created_at", { ascending: false })
        .then(({ data: assessments, error: loadError }) => {
          if (loadError) setError("No pudimos cargar los resultados. Verifica las politicas de Supabase.");
          setRows((assessments ?? []) as Assessment[]);
        });
    });
  }, []);

  const filtered = useMemo(() => rows.filter((row) => {
    const haystack = `${row.participant_name} ${row.phone} ${row.email ?? ""}`.toLowerCase();
    const withinDate = dateRange === "Todas" || new Date(row.created_at).getTime() >= recentCutoff;
    return haystack.includes(query.toLowerCase())
      && (stage === "Todas" || row.result_stage === stage)
      && (membership === "Todos" || row.membership_status === membership)
      && (status === "Todos" || row.follow_up_status === status)
      && withinDate;
  }), [rows, query, stage, membership, status, dateRange]);

  const needsFollowUp = rows.filter((row) => ["Nuevo", "Contactar", "En proceso"].includes(row.follow_up_status)).length;

  function exportCsv(includeFiltered = true) {
    const source = includeFiltered ? filtered : rows;
    const header = ["Nombre", "Telefono", "Correo", "Fecha", "Etapa", "Rol", "Proximo paso", "Estado"];
    const csv = [header, ...source.map((row) => [
      row.participant_name,
      row.phone,
      row.email ?? "",
      new Date(row.created_at).toLocaleDateString("es-US"),
      row.result_stage,
      row.result_role,
      row.next_step,
      row.follow_up_status,
    ])].map((line) => line.map((value) => `"${String(value).replaceAll("\"", "\"\"")}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = includeFiltered ? "resultados-filtrados-ipc.csv" : "todos-los-resultados-ipc.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await createClientSupabase().auth.signOut();
    window.location.href = "/admin/login";
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Ruta de Discipulado IPC</p>
          <h1>{mode === "dashboard" ? "Resumen administrativo" : "Participantes"}</h1>
        </div>
        <div className="nav-row">
          <Link className="secondary-button" href="/admin/seguimiento"><Inbox size={18} /> Seguimiento pastoral</Link>
          <Link className="primary-button" href="/admin/videos">Videos de formación</Link>
          <button className="secondary-button" onClick={logout}><LogOut size={18} /> Salir</button>
        </div>
      </header>

      {mode === "dashboard" && (
        <section className="metric-grid">
          <article><span>Total</span><strong>{rows.length}</strong></article>
          <article><span>Ultimos 30 dias</span><strong>{rows.filter((row) => new Date(row.created_at).getTime() >= recentCutoff).length}</strong></article>
          <article><span>Necesitan seguimiento</span><strong>{needsFollowUp}</strong></article>
          {stages.map((item) => <article key={item.key}><span>{item.name}</span><strong>{rows.filter((row) => row.result_stage === item.name).length}</strong></article>)}
        </section>
      )}

      <section className="admin-tools">
        <label><Search size={16} /><input placeholder="Buscar por nombre, telefono o correo" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <select value={stage} onChange={(event) => setStage(event.target.value)}><option>Todas</option>{stages.map((item) => <option key={item.key}>{item.name}</option>)}</select>
        <select value={dateRange} onChange={(event) => setDateRange(event.target.value)}><option>Todas</option><option>Ultimos 30 dias</option></select>
        <select value={membership} onChange={(event) => setMembership(event.target.value)}><option>Todos</option><option>Si</option><option>No</option><option>No estoy seguro</option></select>
        <select value={status} onChange={(event) => setStatus(event.target.value)}><option>Todos</option>{followUpStatuses.map((item) => <option key={item}>{item}</option>)}</select>
        <button className="secondary-button" onClick={() => exportCsv(false)}><Download size={16} /> Todos</button>
        <button className="primary-button" onClick={() => exportCsv(true)}><Download size={16} /> Filtrados</button>
      </section>

      {error && <p className="error-text">{error}</p>}
      {failed && <p role="status">No pudimos cargar el avance de formación. Los diagnósticos siguen disponibles.</p>}

      <div className="table-wrap">
        <table>
          <thead><tr><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Fecha</th><th>Etapa</th><th>Rol</th><th>Formación</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>{row.participant_name}</td>
                <td>{row.phone}</td>
                <td>{row.email ?? "No indicado"}</td>
                <td>{new Date(row.created_at).toLocaleDateString("es-US")}</td>
                <td><span className="stage-tag">{row.result_stage}</span></td>
                <td>{row.result_role}</td>
                <td>{reports[row.id] ? <JourneyReport report={reports[row.id]} /> : row.next_step}</td>
                <td>{row.follow_up_status}</td>
                <td><Link className="icon-link" aria-label={`Ver perfil de ${row.participant_name}`} href={`/admin/participantes/${row.id}`}><FileText size={18} /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
