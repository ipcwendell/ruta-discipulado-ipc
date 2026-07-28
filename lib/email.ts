import { Resend } from "resend";
import type { AssessmentResult } from "@/lib/scoring";

type EmailSendResult = {
  ok: boolean;
  error?: string;
};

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

export async function sendAdminNotification(assessment: EmailAssessment, appUrl: string): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!apiKey || !adminEmail) return { ok: false, error: "EMAIL_NOT_CONFIGURED" };

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Ruta IPC <onboarding@resend.dev>",
    to: adminEmail,
    subject: `Nuevo diagnostico IPC: ${assessment.participant_name}`,
    html: `
      <h1>Nuevo diagnostico completado</h1>
      <p><strong>Nombre:</strong> ${assessment.participant_name}</p>
      <p><strong>Telefono:</strong> ${assessment.phone}</p>
      <p><strong>Correo:</strong> ${assessment.email ?? "No indicado"}</p>
      <p><strong>Miembro:</strong> ${assessment.membership_status}</p>
      <p><strong>Etapa:</strong> ${assessment.result_stage}</p>
      <p><strong>Rol:</strong> ${assessment.result_role}</p>
      <p><strong>Proximo paso:</strong> ${assessment.next_step}</p>
      <p><a href="${appUrl}/admin/participantes/${assessment.id}">Ver en el panel administrativo</a></p>
    `,
  });

  if (error) {
    console.error("Resend admin notification failed", error);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function sendParticipantResult(email: string, name: string, result: AssessmentResult, appUrl: string, id: string): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "EMAIL_NOT_CONFIGURED" };

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL ?? "Ruta IPC <onboarding@resend.dev>",
    to: email,
    subject: "Tu resultado de la Ruta de Discipulado IPC",
    html: `
      <h1>${name}, tu etapa actual es ${result.stageName}</h1>
      <p><strong>Rol:</strong> ${result.role}</p>
      <p>${result.description}</p>
      <h2>Tu proximo paso</h2>
      <p>${result.nextStep}</p>
      <p><a href="${appUrl}/diagnostico/resultado/${id}">Ver resultado completo</a></p>
    `,
  });

  if (error) {
    console.error("Resend participant result failed", error);
    return { ok: false, error: error.message };
  }

  return { ok: true };
}
