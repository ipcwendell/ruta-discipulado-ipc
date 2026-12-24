"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown, FlaskConical, RotateCcw } from "lucide-react";
import { demoAccount, demoKey, demoProgress, readDemo, saveDemo, syllabus } from "@/lib/journey";
import { calculateAssessmentResult, type AnswerMap } from "@/lib/scoring";
import { calculateGiftAssessmentResult, type GiftAnswerMap } from "@/lib/giftScoring";
import { getQuestionAnswerOptions, questions } from "@/config/discipleship";
import { giftQuestions } from "@/config/gifts";

export function sampleAnswers(gifts: boolean) {
  return gifts
    ? Object.fromEntries(giftQuestions.map(q => [q.id, q.gift === "hospitalidad" ? 5 : 1 + q.id % 4])) as GiftAnswerMap
    : Object.fromEntries(questions.map(q => [q.id, q.id > 15 ? 0 :
      getQuestionAnswerOptions(q).find(option => option.value >= 2)!.value])) as AnswerMap;
}

function jump(step: number) {
  if (step < 0) {
    sessionStorage.removeItem(demoKey);
    sessionStorage.removeItem("ipc-demo-diagnostico");
    sessionStorage.removeItem("ipc-demo-dones");
    window.location.assign("/prueba");
    return;
  }
  const data = readDemo() || demoAccount("ana@example.org");
  data.displayName ||= "Ana";
  data.diagnosis ||= calculateAssessmentResult(sampleAnswers(false) as AnswerMap);
  data.progress = demoProgress(step);
  data.gifts = step > syllabus.length ? calculateGiftAssessmentResult(sampleAnswers(true) as GiftAnswerMap) : undefined;
  data.requested = false;
  saveDemo(data);
  window.location.assign("/prueba" + (data.gifts ? "/mi-ruta/mision" : step === syllabus.length ? "/dones" : "/mi-ruta"));
}

export function DemoTools() {
  return <aside className="trial-bar">
    <details>
      <summary><FlaskConical size={15} /> Modo de prueba <ChevronDown size={15} /></summary>
      <div>
        <button onClick={() => jump(-1)}><RotateCcw size={16} /> Reiniciar prueba</button>
        <button onClick={() => jump(0)}>Primera lección</button>
        <button onClick={() => jump(4)}>Segunda serie</button>
        <button onClick={() => jump(11)}>Tercera serie</button>
        <button onClick={() => jump(syllabus.length - 1)}>Última lección</button>
        <button onClick={() => jump(syllabus.length)}>Test de dones</button>
        <button onClick={() => jump(syllabus.length + 1)}>Paso pastoral</button>
        <button onClick={() => window.location.assign("/prueba/admin/seguimiento")}>Seguimiento pastoral</button>
      </div>
    </details>
  </aside>;
}

export function DemoAccess() {
  const [email, setEmail] = useState("ana@example.org");
  const [code, setCode] = useState(false);
  return <main className="formation-shell participant-account">
    <div className="account-body">
      <Link href="/prueba"><ArrowLeft size={16} /> Inicio</Link>
      <p className="eyebrow">Ruta de Discipulado IPC</p>
      <h1>{code ? "Revisa tu correo" : "Tu camino en IPC"}</h1>
      <form onSubmit={e => {
        e.preventDefault();
        if (!code) { setCode(true); return; }
        const old = readDemo();
        if (old?.email !== email) {
          sessionStorage.removeItem("ipc-demo-diagnostico");
          sessionStorage.removeItem("ipc-demo-dones");
          saveDemo(demoAccount(email));
        }
        window.location.assign("/prueba/mi-ruta");
      }}>
        {code ? <>
          <p>Acceso simulado para <strong>{email}</strong>. Usa el código de prueba <strong>123456</strong>.</p>
          <label>Código de acceso<input key="otp" autoFocus name="code" required inputMode="numeric" pattern="123456" defaultValue="123456" /></label>
          <button className="primary-button">Entrar <ArrowRight size={18} /></button>
          <button type="button" onClick={() => setCode(false)}>Cambiar correo</button>
        </> : <>
          <p>Vas a probar la ruta como participante. No se envían correos ni se guardan datos en IPC.</p>
          <label>Correo electrónico<input key="email" type="email" value={email} required onChange={e => setEmail(e.target.value)} /></label>
          <button className="primary-button">Recibir código de prueba <ArrowRight size={18} /></button>
        </>}
      </form>
    </div>
  </main>;
}

export function DemoProfile() {
  const [name, setName] = useState(readDemo()?.displayName || "");
  return <main className="formation-shell participant-account"><div className="account-body">
    <Link href="/prueba/mi-ruta"><ArrowLeft size={18} /> Mi ruta</Link>
    <h1>Mi cuenta</h1>
    <form onSubmit={e => {
      e.preventDefault();
      saveDemo({ ...readDemo()!, displayName: name.trim() });
      window.location.assign("/prueba/mi-ruta");
    }}>
      <label>Editar nombre<input maxLength={40} required value={name} onChange={e => setName(e.target.value)} /></label>
      <button className="primary-button">Guardar y volver</button>
      <button type="button" onClick={() => jump(-1)}>Reiniciar prueba</button>
    </form>
  </div></main>;
}
