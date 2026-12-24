import { Resend } from "resend";
import type { AssessmentResult } from "@/lib/scoring";
import type { Conversation } from "@/lib/conversations";
import { getCourseLesson } from "@/config/courses";

type EmailSendResult = {
  ok: boolean;
  error?: string;
};

function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// A local development URL must not end up in production email.
export function emailOrigin() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured && URL.canParse(configured)) {
    const url = new URL(configured);
    if (url.protocol === "https:" && !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
      return url.origin;
    }
  }
  const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return domain ? new URL("https://" + domain).origin : undefined;
}

type EmailAssessment = {
  id: string;
  participant_name: string;
  email: string | null;
  phone: string;
  membership_status: string;
  result_stage: string;
  result_role: string;
  next_step: string;
};

export type ConversationNotice = Pick<Conversation, "id" | "course_slug" | "lesson_slug"> & {
  participant: Pick<Conversation["participant"], "participant_name" | "phone">;
};

export async function sendConversationNotification(request: ConversationNotice): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return false;
  const lesson = getCourseLesson(request.course_slug, request.lesson_slug);
  const { participant_name, phone } = request.participant;
  const url = emailOrigin();
  const link = url ? new URL("/admin/seguimiento", url).href : null;
  const { data, error } = await new Resend(apiKey).emails.send({
    from, to: "info@ipcwendell.com",
    subject: "Formación IPC: nueva solicitud de conversación",
    html: `<h1>Seguimiento pastoral</h1>
      <p><strong>Nombre:</strong> ${escapeText(participant_name)}</p>
      <p><strong>Teléfono:</strong> ${escapeText(phone)}</p>
      <p><strong>Lección:</strong> ${escapeText(lesson?.title ?? request.lesson_slug)}</p>
      ${link ? `<p><a href="${link}">Abrir la bandeja de seguimiento</a></p>` : ""}`,
  }, { idempotencyKey: "ipc-conversation/" + request.id });
  return !!data?.id && !error;
}

export async function sendAdminNotification(assessment: EmailAssessment, appUrl: string): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!apiKey || !adminEmail) return { ok: false, error: "EMAIL_NOT_CONFIGURED" };

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Ruta IPC <onboarding@resend.dev>",
    to: adminEmail,
    subject: "Nuevo diagnóstico de IPC",
    html: `
      <h1>Nuevo diagnóstico completado</h1>
      <p><strong>Nombre:</strong> ${escapeText(assessment.participant_name)}</p>
      <p><strong>Teléfono:</strong> ${escapeText(assessment.phone)}</p>
      <p><strong>Correo:</strong> ${escapeText(assessment.email ?? "No indicado")}</p>
      <p><strong>Miembro:</strong> ${assessment.membership_status}</p>
      <p><strong>Etapa:</strong> ${assessment.result_stage}</p>
      <p><strong>Rol:</strong> ${assessment.result_role}</p>
      <p><strong>Próximo paso:</strong> ${assessment.next_step}</p>
      <p><a href="${appUrl}/admin/participantes/${assessment.id}">Ver en el panel administrativo</a></p>
    `,
  });

  if (error) {
    console.error("Resend admin notification failed", error);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function sendParticipantResult(email: string, name: string, result: AssessmentResult, appUrl: string, id: string, privateResult = false): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "EMAIL_NOT_CONFIGURED" };

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Ruta IPC <onboarding@resend.dev>",
    to: email,
    subject: "Tu resultado de la Ruta de Discipulado IPC",
    html: `
      <h1>${escapeText(name)}, tu etapa actual es ${result.stageName}</h1>
      <p><strong>Rol:</strong> ${result.role}</p>
      <p>${result.description}</p>
      <h2>Tu próximo paso</h2>
      <p>${result.nextStep}</p>
      <p><a href="${appUrl}${privateResult ? "/mi-ruta/resultado" : "/diagnostico/resultado/" + id}">Ver resultado completo</a></p>
    `,
  });

  if (error) {
    console.error("Resend participant result failed", error);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
