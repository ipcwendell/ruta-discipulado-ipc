import { getQuestionAnswerOptions, questions, stages } from "@/config/discipleship";
import { giftQuestions } from "@/config/gifts";
import { participantName } from "@/lib/formation";
import { FormationError, formationRequest, loadCatalog, requireUser } from "@/lib/formationServer";
import { calculateGiftAssessmentResult } from "@/lib/giftScoring";
import { journeyStatus, type Journey } from "@/lib/journey";
import { calculateAssessmentResult } from "@/lib/scoring";
import { assessmentPayloadSchema, giftAssessmentPayloadSchema } from "@/lib/validation";
import { emailOrigin, sendAdminNotification, sendParticipantResult } from "@/lib/email";

async function loadJourney(account: Awaited<ReturnType<typeof requireUser>>): Promise<Journey> {
  const { db, user } = account;
  const [catalog, { data: a, error }, { data: g, error: giftsError }] = await Promise.all([
    loadCatalog(account),
    db.from("assessments").select("participant_name,result_stage,result_role,next_step,strengths,growth_areas,stage_scores,contact_requested_at")
      .eq("journey_user_id", user.id).maybeSingle(),
    db.from("gift_assessments").select("top_gifts,gift_scores,next_step,pastoral_note")
      .eq("journey_user_id", user.id).maybeSingle(),
  ]);
  if (error?.code === "42703" || giftsError?.code === "42703") {
    throw new FormationError(409, "La ruta personal aún no está activada.");
  }
  if (error || giftsError) throw new FormationError(503, "Tu ruta personal aún no está disponible. Puedes entrar a Formación.");
  const stage = stages.find(item => item.name === a?.result_stage);
  return {
    ...catalog, email: user.email!, userId: user.id,
    emailAvailable: !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
    displayName: participantName(user.user_metadata?.ipc_display_name) || a?.participant_name.split(" ")[0] || "",
    diagnosis: a && stage ? {
      currentStage: stage.key, stageName: stage.name, role: a.result_role, description: stage.description,
      nextStep: a.next_step, strengths: a.strengths, growthAreas: a.growth_areas, stageScores: a.stage_scores,
    } : undefined,
    gifts: g ? { topGifts: g.top_gifts, scores: g.gift_scores, nextStep: g.next_step, pastoralNote: g.pastoral_note } : undefined,
    requested: !!a?.contact_requested_at,
  };
}

export function GET(request: Request) {
  return formationRequest(async () => loadJourney(await requireUser(request)));
}

export function POST(request: Request) {
  return formationRequest(async () => {
    const account = await requireUser(request);
    const { db, user } = account;
    const input = await request.json().catch(() => null);
    const current = await loadJourney(account);
    const appUrl = emailOrigin() || new URL(request.url).origin;
    const invalid = new FormationError(400, "Revisa tus datos y completa todas las respuestas.");
    if (input?.action === "diagnosis") {
      if (current.diagnosis) return { saved: true };
      const parsed = assessmentPayloadSchema.safeParse({ ...input, email: user.email });
      if (!parsed.success) throw invalid;
      const p = parsed.data;
      const result = calculateAssessmentResult(p.answers);
      const row = {
        participant_name: p.participantName.trim(), email: user.email!, phone: p.phone,
        membership_status: p.membershipStatus, ministry: p.ministry || null, result_stage: result.stageName,
        result_role: result.role, next_step: result.nextStep, strengths: result.strengths,
        growth_areas: result.growthAreas, stage_scores: result.stageScores,
      };
      const { data: id } = await db.rpc("save_ipc_journey", {
        p_user: user.id, p_kind: "diagnosis", p_result: row,
        p_answers: questions.map(q => ({
          question_id: q.id, stage: q.stage, question_text: q.text, answer_value: p.answers[q.id],
          answer_label: getQuestionAnswerOptions(q).find(o => o.value === p.answers[q.id])!.label,
          is_critical: !!q.critical,
        })),
      }).throwOnError();
      if (id) await Promise.allSettled([
        sendAdminNotification({ id, ...row }, appUrl),
        current.emailAvailable && p.sendEmail && sendParticipantResult(user.email!, row.participant_name, result, appUrl, id, true),
      ]);
    } else {
      if (!current.diagnosis || journeyStatus(current).next) throw new FormationError(403, "Completa tu ruta de formación primero.");
      if (input?.action === "gifts") {
        if (current.gifts) return { saved: true };
        const parsed = giftAssessmentPayloadSchema.pick({ answers: true, consent: true }).safeParse(input);
        if (!parsed.success) throw invalid;
        const result = calculateGiftAssessmentResult(parsed.data.answers);
        await db.rpc("save_ipc_journey", {
          p_user: user.id, p_kind: "gifts",
          p_result: { top_gifts: result.topGifts, gift_scores: result.scores, next_step: result.nextStep, pastoral_note: result.pastoralNote },
          p_answers: giftQuestions.map(q => ({
            question_id: q.id, gift: q.gift, question_text: q.text, answer_value: parsed.data.answers[q.id],
          })),
        }).throwOnError();
      } else if (input?.action === "contact" && current.gifts) {
        await db.from("assessments").update({ follow_up_status: "Contactar", contact_requested_at: new Date().toISOString() })
          .eq("journey_user_id", user.id).is("contact_requested_at", null).throwOnError();
      } else throw invalid;
    }
    return { saved: true };
  });
}
