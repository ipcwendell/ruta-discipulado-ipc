"use client";

import { useEffect, useState } from "react";
import { Download, Save } from "lucide-react";
import Link from "next/link";
import { followUpStatuses, stages, type StageKey } from "@/config/discipleship";
import { createClientSupabase } from "@/lib/supabase";
import { isAdmin } from "@/lib/formationClient";
import { JourneyReport, useJourneyReports } from "./JourneyAdmin";

type AssessmentDetail = {
  id: string;
  participant_name: string;
  email: string | null;
  phone: string;
  membership_status: string;
  ministry: string | null;
  result_stage: string;
  result_role: string;
  next_step: string;
  strengths: string[];
  growth_areas: string[];
  stage_scores: Record<StageKey, { total: number; average: number; percentage: number; established: boolean }>;
  follow_up_status: string;
  created_at: string;
  assessment_answers: Array<{ question_id: number; question_text: string; answer_label: string; answer_value: number; stage: StageKey; is_critical: boolean }>;
  admin_notes: Array<{ id: string; note: string; created_at: string }>;
};

export function ParticipantProfile({ id }: { id: string }) {
  const [data, setData] = useState<AssessmentDetail | null>(null);
  const { reports, failed } = useJourneyReports(data ? [id] : []);
  const [status, setStatus] = useState("Nuevo");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const supabase = createClientSupabase();
    const { data: session } = await supabase.auth.getSession();
    if (!session.session || !(await isAdmin().catch(() => false))) {
      window.location.href = "/admin/login";
      return;
    }
    const { data: detail } = await supabase
      .from("assessments")
      .select("*, assessment_answers(*), admin_notes(*)")
      .eq("id", id)
      .order("question_id", { referencedTable: "assessment_answers", ascending: true })
      .order("created_at", { referencedTable: "admin_notes", ascending: false })
      .single();
    setData(detail as AssessmentDetail);
    setStatus((detail as AssessmentDetail)?.follow_up_status ?? "Nuevo");
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!data) return;
    const supabase = createClientSupabase();
    await supabase.from("assessments").update({ follow_up_status: status }).eq("id", data.id);
    if (note.trim()) {
      await supabase.from("admin_notes").insert({ assessment_id: data.id, note });
      setNote("");
    }
    setMessage("Seguimiento actualizado.");
    await load();
  }

  function exportAnswers() {
    if (!data) return;
    const rows = [["Pregunta", "Etapa", "Respuesta", "Valor", "Critica"], ...data.assessment_answers.map((answer) => [
      answer.question_text,
      answer.stage,
      answer.answer_label,
      String(answer.answer_value),
      answer.is_critical ? "Si" : "No",
    ])];
    const csv = rows.map((line) => line.map((value) => `"${value.replaceAll("\"", "\"\"")}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `respuestas-${data.participant_name}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!data) return <main className="admin-shell"><p>Cargando participante...</p></main>;

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Perfil individual</p>
          <h1>{data.participant_name}</h1>
        </div>
        <Link className="secondary-button link-button" href="/admin/participantes">Volver</Link>
      </header>

      <section className="profile-grid">
        <article><h2>Contacto</h2><p>{data.phone}</p><p>{data.email ?? "Correo no indicado"}</p><p>Miembro: {data.membership_status}</p><p>{data.ministry ?? "Sin ministerio indicado"}</p></article>
        <article><h2>Resultado</h2><p className="stage-tag">{data.result_stage}</p><p>{data.result_role}</p><p>{data.next_step}</p></article>
        <article><h2>Seguimiento</h2><select value={status} onChange={(event) => setStatus(event.target.value)}>{followUpStatuses.map((item) => <option key={item}>{item}</option>)}</select><textarea placeholder="Nota privada" value={note} onChange={(event) => setNote(event.target.value)} /><button className="primary-button" onClick={save}><Save size={16} /> Guardar</button>{message && <p>{message}</p>}</article>
      </section>

      {reports[id] && <JourneyReport report={reports[id]} detail />}
      {failed && <p role="status">No pudimos cargar el avance de formación.</p>}
      <section className="result-grid admin-result">
        <div>
          <h2>Puntaje por etapa</h2>
          {stages.map((stage) => (
            <div className="score-row" key={stage.key}>
              <span>{stage.name}</span>
              <div><b style={{ width: `${data.stage_scores[stage.key]?.percentage ?? 0}%` }} /></div>
              <strong>{data.stage_scores[stage.key]?.percentage ?? 0}%</strong>
            </div>
          ))}
        </div>
        <div><h2>Fortalezas</h2>{data.strengths.map((item) => <p className="soft-chip" key={item}>{item}</p>)}<h2>Areas de crecimiento</h2>{data.growth_areas.map((item) => <p className="soft-chip warm" key={item}>{item}</p>)}</div>
      </section>

      <section className="answers-section">
        <div className="section-title"><h2>Respuestas completas</h2><button className="secondary-button" onClick={exportAnswers}><Download size={16} /> Exportar respuestas</button></div>
        {data.assessment_answers.map((answer) => (
          <div className="answer-line" key={answer.question_id}>
            <p>{answer.question_id}. {answer.question_text}</p>
            <span>{answer.answer_label}</span>
          </div>
        ))}
      </section>

      <section className="answers-section">
        <h2>Notas privadas</h2>
        {data.admin_notes.length ? data.admin_notes.map((item) => <p className="note-line" key={item.id}>{item.note}<small>{new Date(item.created_at).toLocaleString("es-US")}</small></p>) : <p>No hay notas todavia.</p>}
      </section>
    </main>
  );
}
