"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, FlaskConical, ShieldCheck } from "lucide-react";
import { getQuestionAnswerOptions, questions, stages } from "@/config/discipleship";
import { giftAnswerOptions, giftQuestions } from "@/config/gifts";
import { calculateAssessmentResult, type AnswerMap } from "@/lib/scoring";
import { calculateGiftAssessmentResult, type GiftAnswerMap } from "@/lib/giftScoring";
import { saveDemo, type Journey } from "@/lib/journey";
import { diagnosisVersion, restoreDiagnosis, revisionNotice } from "@/lib/diagnosisDraft";
import { formationApi } from "@/lib/formationClient";
import { sampleAnswers } from "./JourneyPreview";

type Draft = {
  participantName: string; phone: string; ministry: string;
  version?: number; previousAnswers?: Record<number, number>;
  consent: boolean; sendEmail: boolean; step: number; answers: Record<number, number>;
};

export function JourneySurvey({ data, gifts, demo }: { data: Journey; gifts: boolean; demo: boolean }) {
  const list = gifts ? giftQuestions : questions;
  const key = `ipc-${data.userId}-${gifts ? "dones" : "diagnostico"}`;
  const [draft, update] = useState<Draft>(() => {
    try {
      const parsed = JSON.parse(sessionStorage.getItem(key) || "null");
      if (parsed?.step >= 0 && parsed.step <= list.length && parsed.answers) {
        return gifts ? parsed : { ...parsed, ...restoreDiagnosis(parsed) };
      }
    } catch { /* Private browsing can block drafts. */ }
    return { participantName: demo ? "Ana García" : data.displayName, phone: demo ? "555-0100" : "",
      version: gifts ? undefined : diagnosisVersion, ministry: "", consent: false, sendEmail: false, step: 0, answers: {} };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const questionTitle = useRef<HTMLHeadingElement>(null);
  const { step, answers } = draft;
  const q = list[step - 1];
  const options = q && ("stage" in q ? getQuestionAnswerOptions(q) : giftAnswerOptions);
  const name = draft.participantName.trim().split(" ")[0];
  function change(partial: Partial<Draft>) { update(prev => ({ ...prev, ...partial })); }
  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify(draft)); } catch { /* Continue without a draft. */ }
  }, [draft, key]);
  useEffect(() => {
    questionTitle.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  async function submit(values: Draft) {
    if (saving || !values.consent) return;
    setSaving(true);
    setError("");
    try {
      if (demo) {
        saveDemo(gifts ? { ...data, gifts: calculateGiftAssessmentResult(values.answers as GiftAnswerMap) }
          : { ...data, displayName: data.displayName || values.participantName.trim().split(" ")[0],
            diagnosis: calculateAssessmentResult(values.answers as AnswerMap) });
      } else {
        await formationApi("ruta", gifts
          ? { action: "gifts", consent: true, answers: values.answers }
          : { action: "diagnosis", participantName: values.participantName, phone: values.phone,
            ministry: values.ministry, consent: values.consent, sendEmail: values.sendEmail, answers: values.answers }, data.userId);
      }
      try { sessionStorage.removeItem(key); } catch { /* No draft to clear. */ }
      window.location.replace((demo ? "/prueba" : "") + (gifts ? "/mi-ruta/mision" : "/mi-ruta/resultado"));
    } catch {
      setSaving(false);
      setError("No pudimos guardar tus respuestas. Revisa tu conexión y vuelve a intentarlo.");
    }
  }
  return <section className="path-content path-survey">
    <p className="eyebrow">{gifts ? "Dones espirituales" : "Mi punto de partida"} · {step ? `${step} de ${list.length}` : `${list.length} ${gifts ? "afirmaciones" : "preguntas"}`}</p>
    <form onSubmit={event => {
      event.preventDefault();
      if (saving) return;
      if (step === list.length) void submit(draft);
      else change({ step: step + 1 });
    }}>
      {!q ? <>
        <h1>{gifts ? "¿Cómo puedes servir?" : data.displayName ? `Hola, ${data.displayName}.` : "Queremos conocerte."}</h1>
        <p className="route-intro">{gifts ? "Piensa en cómo sirves hoy. Tus respuestas nos ayudarán a explorar contigo dónde puedes poner en práctica tus dones."
          : "Piensa en lo que vives hoy. Si acabas de llegar a IPC, está bien que haya cosas que aún no hayas hecho. No hay respuestas correctas o incorrectas."}</p>
        {!gifts && draft.previousAnswers && <p role="status" className="route-intro">{revisionNotice}</p>}
        {!gifts && <div className="path-fields">
          <label>Nombre completo<input autoComplete="name" required pattern=".*\S.*\S.*\S.*" maxLength={90}
            value={draft.participantName} onChange={e => change({ participantName: e.target.value })} /></label>
          <label>Teléfono<input type="tel" autoComplete="tel" required pattern="(?:[^0-9]*[0-9]){7,15}[^0-9]*" title="Escribe entre 7 y 15 dígitos."
            maxLength={32} value={draft.phone} onChange={e => change({ phone: e.target.value })} /></label>
          <label>Ministerio o grupo (opcional)<input maxLength={100} value={draft.ministry} onChange={e => change({ ministry: e.target.value })} /></label>
        </div>}
        <p className="path-email"><ShieldCheck size={17} /> {data.email}</p>
        <label className="path-consent"><input type="checkbox" required checked={draft.consent} onChange={e => change({ consent: e.target.checked })} />
          {demo ? "Quiero continuar con datos de prueba." : "Acepto que IPC guarde mis respuestas y pueda contactarme para acompañarme."}</label>
        {data.emailAvailable && !gifts && <label className="path-consent"><input type="checkbox" checked={draft.sendEmail}
          onChange={e => change({ sendEmail: e.target.checked })} /> Deseo recibir mi resultado por correo.</label>}
      </> : <>
        <progress value={step} max={list.length} aria-label="Avance de la evaluación" />
        <div className="path-subtitle">{"stage" in q ? stages.find(s => s.key === q.stage)?.topic : "¿Con qué frecuencia te describe esta frase?"}</div>
        <h1 className="path-prompt" id="question" ref={questionTitle} tabIndex={-1}>{q.text}</h1>
        <fieldset key={step} aria-labelledby="question" className="path-options">
          {options.map(option => <label key={option.value} data-selected={answers[q.id] === option.value}>
            <input type="radio" name="answer" value={option.value} required checked={answers[q.id] === option.value}
              onChange={() => change({ answers: { ...answers, [q.id]: option.value } })} />
            {option.label}
            {answers[q.id] === option.value && <Check size={17} />}
          </label>)}
        </fieldset>
      </>}
      {error && <p role="alert">{error}</p>}
      <div className="path-controls">
        {!!step && <button type="button" disabled={saving} onClick={() => change({ step: step - 1 })}><ArrowLeft size={17} /> Atrás</button>}
        <button className="course-start" disabled={saving || (!!q && answers[q.id] === undefined)}>
          {saving ? "Guardando…" : step === list.length ? "Ver mi resultado" : step ? "Continuar" : gifts ? "Comenzar" : "Descubrir dónde estoy"}
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
    {demo && <button className="route-link" disabled={saving} onClick={() => void submit({
      ...draft, participantName: name || "Ana", consent: true, answers: sampleAnswers(gifts),
    })}><FlaskConical size={16} /> Usar respuestas de ejemplo</button>}
  </section>;
}
