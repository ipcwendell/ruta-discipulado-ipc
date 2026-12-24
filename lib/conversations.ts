import { z } from "zod";
import type { LessonRef, LessonResponse } from "./formation";

export const conversationStatuses = ["Pendiente", "Asignado", "Contactado", "Resuelto"] as const;
export const conversationReasons = {
  questions: "Tiene preguntas",
  disagree: "Todavía no está de acuerdo",
} as const;

export const assignment = z.object({
  status: z.enum(conversationStatuses),
  leader: z.string().trim().max(80).refine(value => !/[\r\n\0]/.test(value)),
}).strict().refine(({ status, leader }) => status === "Pendiente" ? !leader : !!leader, {
  message: "Indica el nombre del líder responsable.",
});

export type Conversation = LessonRef & z.infer<typeof assignment> & {
  id: string;
  assessment_id: string;
  participant: { participant_name: string; phone: string; email: string | null };
  reason: Exclude<LessonResponse, "continue">;
  comment: string | null;
  created_at: string;
  notification: "pending" | "failed" | "sent" | "legacy" | "demo";
  revision: number;
};

const identity = { id: z.uuid(), revision: z.number().int().nonnegative() };
export const conversationAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), ...identity, changes: assignment }).strict(),
  z.object({ action: z.literal("notify"), id: identity.id }).strict(),
]);
