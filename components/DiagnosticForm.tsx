"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail, ShieldCheck } from "lucide-react";
import { getQuestionAnswerOptions, questions, stages, type AnswerValue } from "@/config/discipleship";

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

export function DiagnosticForm() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <main className="app-shell narrow">
        <section className="survey-card">
          <p className="eyebrow">Ruta de Discipulado IPC</p>
          <h1>Preparando diagnostico...</h1>
          <p className="stage-copy">Estamos cargando una experiencia segura para guardar tu avance en este dispositivo.</p>
        </section>
      </main>
    );
  }

  return <DiagnosticFormInner />;
}

function DiagnosticFormInner() {
  const { control, register, setValue } = useForm<Participant>({
    defaultValues: emptyParticipant,
    mode: "onChange",
  });
  const watchedParticipant = useWatch({ control });
  const participant = useMemo(() => ({ ...emptyParticipant, ...watchedParticipant }), [watchedParticipant]);
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorTone, setErrorTone] = useState<"error" | "notice">("error");

  const blocks = useMemo(() => [
    { type: "participant" as const, title: "Tus datos" },
    ...stages.map((stage) => ({ type: "stage" as const, title: stage.name, stage })),
  ], []);

  useEffect(() => {
    const saved = window.localStorage.getItem("ipc-diagnostico");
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
    window.localStorage.setItem("ipc-diagnostico", JSON.stringify({ participant, answers, step }));
  }, [participant, answers, step]);

  const answeredCount = Object.keys(answers).length;
  const progress = Math.round(((step + answeredCount / questions.length) / blocks.length) * 100);
  const block = blocks[step];

  function canContinue() {
    if (block.type === "participant") {
      return participant.participantName.trim().length >= 3 && participant.phone.trim().length >= 7 && participant.consent;
    }
    return questions.filter((question) => question.stage === block.stage.key).every((question) => answers[question.id] !== undefined);
  }

  async function submit() {
    setError("");
    setErrorTone("error");
    setLoading(true);
    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(participant.email ? { ...participant, answers } : { ...participant, email: "", sendEmail: false, answers }),
      });
      const data = await response.json().catch(() => ({
        error: "No pudimos leer la respuesta del servidor. Revisa la configuracion y vuelve a intentar.",
      }));
      if (!response.ok) {
        setErrorTone(data.code === "CONFIG_MISSING" ? "notice" : "error");
        throw new Error(data.error ?? "No pudimos guardar el diagnostico.");
      }
      window.localStorage.removeItem("ipc-diagnostico");
      window.location.href = `/diagnostico/resultado/${data.id}`;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrio un problema.");
      setLoading(false);
    }
  }

  return (
    <main className="app-shell narrow">
      <div className="progress-bar" aria-label="Progreso del diagnostico">
        <span style={{ width: `${Math.min(progress, 100)}%` }} />
      </div>

      <section className="survey-card">
        <p className="eyebrow">Ruta de Discipulado IPC</p>
        <h1>{block.title}</h1>

        {block.type === "participant" ? (
          <div className="form-grid">
            <div className="notice">
              <ShieldCheck size={20} />
              <p>Este diagnostico no mide tu valor, tu salvacion ni toda tu madurez espiritual. Su proposito es ayudarte a identificar donde te encuentras dentro de la Ruta de Discipulado IPC y cual puede ser tu proximo paso.</p>
            </div>
            <label>Nombre completo<input required {...register("participantName", { required: true, minLength: 3 })} /></label>
            <label>Correo electronico <small>opcional</small><input type="email" {...register("email")} /></label>
            <label>Numero de telefono<input required {...register("phone", { required: true, minLength: 7 })} /></label>
            <label>Es actualmente miembro de IPC<select {...register("membershipStatus")}><option>Si</option><option>No</option><option>No estoy seguro</option></select></label>
            <label>Ministerio o Grupo Misional <small>opcional</small><input {...register("ministry")} /></label>
            <label className="check-row"><input type="checkbox" {...register("consent", { required: true })} /> Acepto que IPC guarde mis respuestas y pueda contactarme.</label>
            <label className="check-row"><input type="checkbox" disabled={!participant.email} {...register("sendEmail")} /> Deseo recibir mi resultado por correo.</label>
          </div>
        ) : (
          <div className="question-list">
            <p className="stage-copy">{block.stage.description}</p>
            {questions.filter((question) => question.stage === block.stage.key).map((question) => (
              <fieldset className="question-card" key={question.id}>
                <legend>{question.id}. {question.text}</legend>
                <div className="answer-grid">
                  {getQuestionAnswerOptions(question).map((option) => (
                    <label className={answers[question.id] === option.value ? "selected" : ""} key={option.value}>
                      <input type="radio" name={`q-${question.id}`} checked={answers[question.id] === option.value} onChange={() => setAnswers({ ...answers, [question.id]: option.value })} />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        )}

        {error && <p className={errorTone === "notice" ? "notice-text" : "error-text"}>{error}</p>}
        <div className="nav-row">
          <button className="secondary-button" disabled={step === 0 || loading} onClick={() => setStep(step - 1)}><ArrowLeft size={18} /> Regresar</button>
          {step < blocks.length - 1 ? (
            <button className="primary-button" disabled={!canContinue()} onClick={() => setStep(step + 1)}>Continuar <ArrowRight size={18} /></button>
          ) : (
            <button className="primary-button" disabled={!canContinue() || loading || answeredCount < questions.length} onClick={submit}>{loading ? <Loader2 className="spin" size={18} /> : <CheckCircle2 size={18} />} Ver resultado</button>
          )}
        </div>
        {participant.email && <p className="micro"><Mail size={14} /> Puedes pedir una copia por correo antes o despues de finalizar.</p>}
      </section>
    </main>
  );
}
