"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Mail, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { stages, type StageKey } from "@/config/discipleship";

type ResultData = {
  id: string;
  participant_name: string;
  result_stage: string;
  result_role: string;
  next_step: string;
  strengths: string[];
  growth_areas: string[];
  stage_scores: Record<StageKey, { percentage: number }>;
  has_email: boolean;
};

export function ResultView({ id, allowEmail }: { id: string; allowEmail: boolean }) {
  const [data, setData] = useState<ResultData | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`/api/assessments/${id}/public`).then((response) => response.json()).then(setData);
  }, [id]);

  async function sendEmail() {
    setMessage("Enviando...");
    const response = await fetch(`/api/assessments/${id}/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data?.has_email ? {} : { email }),
    });
    const payload = await response.json().catch(() => ({}));
    setMessage(response.ok ? "Resultado enviado." : payload.error ?? "No pudimos enviar el correo.");
  }

  if (!data) {
    return <main className="app-shell narrow"><section className="survey-card"><RefreshCcw className="spin" /> Cargando resultado...</section></main>;
  }

  const stage = stages.find((item) => item.name === data.result_stage) ?? stages[0];

  return (
    <main className="app-shell narrow">
      <section className="result-hero">
        <p className="eyebrow">Resultado de {data.participant_name}</p>
        <h1>Tu etapa actual es: {data.result_stage}</h1>
        <p className="role-line">Tu rol dentro de la ruta es: <strong>{data.result_role}</strong></p>
        <p>{stage.description}</p>
      </section>

      <section className="result-grid">
        <div>
          <h2>Desarrollo por etapa</h2>
          {stages.map((item) => (
            <div className="score-row" key={item.key}>
              <span>{item.name}</span>
              <div><b style={{ width: `${data.stage_scores[item.key]?.percentage ?? 0}%` }} /></div>
              <strong>{data.stage_scores[item.key]?.percentage ?? 0}%</strong>
            </div>
          ))}
        </div>
        <div>
          <h2>Fortalezas</h2>
          {data.strengths.map((item) => <p className="soft-chip" key={item}>{item}</p>)}
          <h2>Areas de crecimiento</h2>
          {data.growth_areas.map((item) => <p className="soft-chip warm" key={item}>{item}</p>)}
        </div>
      </section>

      <section className="next-step">
        <h2>Tu próximo paso</h2>
        <p>{data.next_step}</p>
        <Link className="primary-button" href="/formacion">Continuar con mi formación</Link>
      </section>

      {allowEmail && <section className="email-box">
        {data.has_email ? (
          <p className="micro"><Mail size={14} /> Usaremos el correo que escribiste al comenzar.</p>
        ) : (
          <input type="email" placeholder="tu-correo@ejemplo.com" value={email} onChange={(event) => setEmail(event.target.value)} />
        )}
        <button className="primary-button" disabled={!data.has_email && !email} onClick={sendEmail}><Mail size={18} /> Enviar a mi correo</button>
        {message && <span>{message}</span>}
      </section>}

      <Link className="secondary-button link-button" href="/"><ArrowLeft size={18} /> Volver a la pagina principal</Link>
    </main>
  );
}
