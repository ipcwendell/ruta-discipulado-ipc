import { z } from "zod";
import { questions } from "@/config/discipleship";
import { giftQuestions } from "@/config/gifts";

export const participantSchema = z.object({
  participantName: z.string().min(3, "Escribe tu nombre completo."),
  email: z.string().email("Correo invalido.").optional().or(z.literal("")),
  phone: z.string().min(7, "Escribe un telefono valido."),
  membershipStatus: z.enum(["Si", "No", "No estoy seguro"]),
  ministry: z.string().optional(),
  consent: z.literal(true, {
    message: "Necesitamos tu consentimiento para guardar tus respuestas.",
  }),
  sendEmail: z.boolean().optional(),
});

export const assessmentPayloadSchema = participantSchema.extend({
  answers: z.record(
    z.coerce.number(),
    z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  ).refine((answers) => questions.every((question) => answers[question.id] !== undefined), {
    message: "Faltan respuestas obligatorias.",
  }),
});

export const giftAssessmentPayloadSchema = participantSchema.extend({
  answers: z.record(
    z.coerce.number(),
    z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  ).refine((answers) => giftQuestions.every((question) => answers[question.id] !== undefined), {
    message: "Faltan respuestas obligatorias.",
  }),
});
