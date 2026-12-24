"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Inbox, Mail, RefreshCw, Save, Search } from "lucide-react";
import { assignment, conversationReasons, conversationStatuses, type Conversation } from "@/lib/conversations";
import { AccessError, formationApi } from "@/lib/formationClient";
import { readDemo, saveDemo, syllabus } from "@/lib/journey";
import { findRow } from "@/lib/formation";
import "./conversationInbox.css";

function lessonFor(row: Conversation) {
  return findRow(syllabus, row.course_slug, row.lesson_slug);
}

export function ConversationInbox({ demo = false }: { demo?: boolean }) {
  const [rows, setRows] = useState<Conversation[]>();
  const [filter, setFilter] = useState("Todas");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const items = demo ? readDemo()?.demoConversations ?? [] : await formationApi<Conversation[]>("seguimiento");
      if (active) setRows(items);
    }
    void load().catch(err => {
      if (!active) return;
      if (err instanceof AccessError && err.status === 401) window.location.replace("/admin/login");
      else setError(err instanceof AccessError ? err.message : "No pudimos cargar las conversaciones.");
    });
    return () => { active = false; };
  }, [demo, refresh]);

  const visible = rows?.filter(row => {
    const { participant_name, phone, email } = row.participant;
    return (filter === "Todas" || row.status === filter) &&
      [participant_name, phone, email, row.leader, lessonFor(row)?.lesson.title]
        .some(value => value?.toLowerCase().includes(search.trim().toLowerCase()));
  });
  function update(row: Conversation) {
    if (demo) {
      const data = readDemo();
      if (!data?.demoConversations) throw new Error();
      saveDemo({ ...data, demoConversations: data.demoConversations.map(item => item.id === row.id ? row : item) });
    }
    setRows(prev => prev?.map(item => item.id === row.id ? row : item));
  }
  return <main className="admin-shell pastoral">
    <Link className="pastoral-back" href={demo ? "/prueba/mi-ruta" : "/admin"}>
      <ArrowLeft size={17} />{demo ? "Mi ruta" : "Resumen administrativo"}
    </Link>
    <header>
      <div>
        <p className="eyebrow">{demo ? "Modo de prueba · Sin envíos reales" : "Formación IPC"}</p>
        <h1>Seguimiento pastoral</h1>
      </div>
      <button className="secondary-button" onClick={() => { setError(""); setRows(undefined); setRefresh(n => n + 1); }}>
        <RefreshCw size={16} /> Actualizar
      </button>
    </header>
    <div className="pastoral-filters">
      <label><Search size={17} /><input type="search" aria-label="Buscar conversaciones" placeholder="Buscar persona, líder o lección"
        value={search} onChange={e => setSearch(e.target.value)} /></label>
      <select aria-label="Filtrar por estado" value={filter} onChange={e => setFilter(e.target.value)}>
        {["Todas", ...conversationStatuses].map(status => <option key={status} value={status}>
          {status} ({rows?.filter(item => status === "Todas" || item.status === status).length ?? 0})
        </option>)}
      </select>
    </div>
    {error ? <p role="alert">{error}</p> : !visible ? <p role="status">Cargando conversaciones…</p>
      : !visible.length ? <p className="pastoral-empty" role="status"><Inbox />
        {rows?.length ? "No hay conversaciones con estos filtros." : "Todavía no hay solicitudes de las lecciones."}</p>
      : visible.map(row => <ConversationRow key={row.id} row={row} demo={demo} update={update} />)}
  </main>;
}

function ConversationRow({ row, demo, update }: {
  row: Conversation; demo: boolean; update: (row: Conversation) => void;
}) {
  const [status, setStatus] = useState(row.status);
  const [leader, setLeader] = useState(row.leader);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const lesson = lessonFor(row);
  const { participant_name, email, phone } = row.participant;
  async function submit(notify: boolean) {
    if (busy) return;
    setBusy(true);
    setFeedback("");
    try {
      if (notify) {
        if (demo) return;
        await formationApi("seguimiento", { action: "notify", id: row.id });
        update({ ...row, notification: "sent" });
        return;
      }
      const changes = assignment.safeParse({ status, leader: status === "Pendiente" ? "" : leader });
      if (!changes.success) return setFeedback("Indica el nombre del líder responsable.");
      const revision = row.revision;
      const saved = demo ? { ...changes.data, revision: revision + 1 }
        : await formationApi<Pick<Conversation, "status" | "leader" | "revision">>(
          "seguimiento", { action: "save", id: row.id, revision, changes: changes.data });
      update({ ...row, ...saved });
      setLeader(saved.leader);
      setFeedback("Seguimiento guardado.");
    } catch (err) {
      setFeedback(err instanceof AccessError ? err.message : "No se guardó el cambio. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return <article aria-label={participant_name}>
    <div>
      <div className="pastoral-meta">
        <span data-status={row.status}>{row.status}</span>
        <time dateTime={row.created_at}>{new Date(row.created_at).toLocaleDateString("es-US", { dateStyle: "medium" })}</time>
      </div>
      <h2>{demo ? participant_name : <Link href={"/admin/participantes/" + row.assessment_id}>{participant_name}</Link>}</h2>
      <p className="pastoral-contact">{phone}{email && " · " + email}</p>
      <h3>{lesson?.course.title ?? row.course_slug} · {lesson?.lesson.title ?? row.lesson_slug}</h3>
      <p>{conversationReasons[row.reason]}</p>
      {row.comment && <blockquote>{row.comment}</blockquote>}
      {!demo && <div className="pastoral-mail">
        <Mail size={15} />
        {{ legacy: "Registro anterior sin aviso", pending: "Aviso pendiente", failed: "Aviso no enviado", sent: "Aviso enviado", demo: "" }[row.notification]}
        {["failed", "pending"].includes(row.notification) && row.status !== "Resuelto" &&
          <button disabled={busy} className="conversation-link" onClick={() => void submit(true)}>Reintentar envío</button>}
      </div>}
    </div>
    <form onSubmit={e => { e.preventDefault(); void submit(false); }}>
      <label>Estado
        <select value={status} disabled={busy} onChange={e => {
          setStatus(e.target.value as Conversation["status"]); setFeedback("");
        }}>
          {conversationStatuses.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {status !== "Pendiente" && <label>Líder responsable
        <input required maxLength={80} disabled={busy} value={leader} onChange={e => {
          setLeader(e.target.value); setFeedback("");
        }} />
      </label>}
      <button className="primary-button" disabled={busy || (status === row.status && leader.trim() === row.leader)}>
        <Save size={16} /> Guardar
      </button>
      {feedback && <p role="status">{feedback}</p>}
    </form>
  </article>;
}
