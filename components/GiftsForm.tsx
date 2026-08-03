"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { giftAnswerOptions, giftQuestions, gifts, type GiftAnswerValue } from "@/config/gifts";

type Participant = {
  participantName: string;
  email: string;
  phone: string;
  membershipStatus: "Si" | "No" | "No estoy seguro";
  ministry: string;
  consent: boolean;
  sendEmail: boolean;
};

const emptyParticipant: Participant = {
  participantName: "",
  email: "",
  phone: "",
  membershipStatus: "No estoy seguro",
  ministry: "",
  consent: false,
  sendEmail: false,
};

const questionsPerStep = 16;

export function GiftsForm() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="app-shell narrow">
        <section className="survey-card">
          <p className="eyebrow">Dones Espirituales IPC</p>
          <h1>Preparando evaluacion...</h1>
          <p className="stage-copy">Estamos cargando una guia sencilla para ayudarte a servir con claridad.</p>
        </section>
      </main>
    );
  }

  return <GiftsFormInner />;
}

function GiftsFormInner() {
  const { control, register, setValue } = useForm<Participant>({
    defaultValues: emptyParticipant,
    mode: "onChange",
  });
  const watchedParticipant = useWatch({ control });
  const participant = useMemo(() => ({ ...emptyParticipant, ...watchedParticipant }), [watchedParticipant]);
  const [answers, setAnswers] = useState<Record<number, GiftAnswerValue>>({});
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const blocks = useMemo(() => [
    { type: "participant" as const, title: "Tus datos" },
    ...Array.from({ length: Math.ceil(giftQuestions.length / questionsPerStep) }, (_, index) => ({
      type: "questions" as const,
      title: `Afirmaciones ${index * questionsPerStep + 1}-${Math.min((index + 1) * questionsPerStep, giftQuestions.length)}`,
      questions: giftQuestions.slice(index * questionsPerStep, (index + 1) * questionsPerStep),
    })),
  ], []);

  useEffect(() => {
    const saved = window.localStorage.getItem("ipc-dones");
    if (saved) {
      const parsed = JSON.parse(saved);
      const savedParticipant = { ...emptyParticipant, ...parsed.participant };
      Object.entries(savedParticipant).forEach(([key, value]) => {
        setValue(key as keyof Participant, value as never);
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswers(parsed.answers ?? {});
      setStep(parsed.step ?? 0);
    }
  }, [setValue]);

  useEffect(() => {
    window.localStorage.setItem("ipc-dones", JSON.stringify({ participant, answers, step }));
  }, [participant, answers, step]);

  const answeredCount = Object.keys(answers).length;
  const progress = Math.round(((step + answeredCount / giftQuestions.length) / blocks.length) * 100);
  const block = blocks[step];

  function canContinue() {
    if (block.type === "participant") {
      return participant.participantName.trim().length >= 3 && participant.phone.trim().length >= 7 && participant.consent;
    }
    return block.questions.every((question) => answers[question.id] !== undefined);
  }

  async function submit() {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/gift-assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(participant.email ? { ...participant, answers } : { ...participant, email: "", sendEmail: false, answers }),
      });
      const data = await response.json().catch(() => ({ error: "No pudimos leer la respuesta del servidor." }));
      if (!response.ok) throw new Error(data.error ?? "No pudimos guardar la evaluacion.");
      window.localStorage.removeItem("ipc-dones");
      window.location.href = `/dones/resultado/${data.id}`;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrio un problema.");
      setLoading(false);
    }
  }

  return (
    <main className="app-shell narrow">
      <div className="progress-bar" aria-label="Progreso de la evaluacion">
        <span style={{ width: `${Math.min(progress, 100)}%` }} />
      </div>

      <section className="survey-card">
        <p className="eyebrow">Dones Espirituales IPC</p>
        <h1>{block.title}</h1>

        {block.type === "participant" ? (
          <div className="form-grid">
            <div className="notice">
              <ShieldCheck size={20} />
              <p>Esta evaluacion no etiqueta tu identidad ni limita tu llamado. Ayuda a iniciar una conversacion pastoral sobre como Dios podria estar equipandote para servir a la iglesia.</p>
            </div>
            <div className="notice">
              <Sparkles size={20} />
              <p>Incluye {gifts.length} areas de dones y {giftQuestions.length} afirmaciones. Responde con honestidad, pensando en patrones visibles en tu vida, no en lo que quisieras aparentar.</p>
            </div>
            <label>Nombre completo<input required {...register("participantName", { required: true, minLength: 3 })} /></label>
            <label>Correo electronico <small>opcional</small><input type="email" {...register("email")} /></label>
            <label>Numero de telefono<input required {...register("phone", { required: true, minLength: 7 })} /></label>
            <label>Es actualmente miembro de IPC<select {...register("membershipStatus")}><option>Si</option><option>No</option><option>No estoy seguro</option></select></label>
            <label>Ministerio o Grupo Misional <small>opcional</small><input {...register("ministry")} /></label>
            <label className="check-row"><input type="checkbox" {...register("consent", { required: true })} /> Acepto que IPC guarde mis respuestas y pueda contactarme.</label>
            <label className="check-row"><input type="checkbox" disabled={!participant.email} {...register("sendEmail")} /> Deseo recibir mi resultado por correo cuando el envio este configurado.</label>
          </div>
        ) : (
          <div className="question-list">
            <p className="stage-copy">Marca que tan frecuente esta afirmacion describe tu vida actual.</p>
            {block.questions.map((question) => (
              <fieldset className="question-card" key={question.id}>
                <legend>{question.id}. {question.text}</legend>
                <div className="answer-grid compact">
                  {giftAnswerOptions.map((option) => (
                    <label className={answers[question.id] === option.value ? "selected" : ""} key={option.value}>
                      <input type="radio" name={`gift-${question.id}`} checked={answers[question.id] === option.value} onChange={() => setAnswers({ ...answers, [question.id]: option.value })} />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}

        {error && <p className="error-text">{error}</p>}
        <div className="nav-row">
          <button className="secondary-button" disabled={step === 0 || loading} onClick={() => setStep(step - 1)}><ArrowLeft size={18} /> Regresar</button>
          {step < blocks.length - 1 ? (
            <button className="primary-button" disabled={!canContinue()} onClick={() => setStep(step + 1)}>Continuar <ArrowRight size={18} /></button>
          ) : (
            <button className="primary-button" disabled={!canContinue() || loading || answeredCount < giftQuestions.length} onClick={submit}>{loading ? <Loader2 className="spin" size={18} /> : <CheckCircle2 size={18} />} Ver resultado</button>
          )}
        </div>
        {participant.email && <p className="micro"><Mail size={14} /> Tu correo queda guardado con tu evaluacion para seguimiento pastoral.</p>}
      </section>
    </main>
  );
}
