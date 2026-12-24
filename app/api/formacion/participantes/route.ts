import { z } from "zod";
import { formationRequest, FormationError, requireUser } from "@/lib/formationServer";
import { findRow } from "@/lib/formation";
import { syllabus } from "@/lib/journey";

export function POST(request: Request) {
  return formationRequest(async () => {
    const { db } = await requireUser(request, true);
    const parsed = z.object({ ids: z.array(z.uuid()).min(1).max(50) }).safeParse(await request.json());
    if (!parsed.success) throw new FormationError(400, "Revisa los participantes.");
    const { data: people } = await db.from("assessments").select("id,journey_user_id,contact_requested_at")
      .in("id", parsed.data.ids).not("journey_user_id", "is", null).throwOnError();
    if (!people.length) return {};
    const ids = people.map(person => person.journey_user_id);
    const [{ data: progress }, { data: gifts }] = await Promise.all([
      db.from("formation_progress").select("user_id,course_slug,lesson_slug,quiz_score,wants_help,watched,reading_confirmed,position_seconds")
        .in("user_id", ids).throwOnError(),
      db.from("gift_assessments").select("journey_user_id,top_gifts,next_step").in("journey_user_id", ids).throwOnError(),
    ]);
    return Object.fromEntries(people.map(person => {
      const saved = progress.filter(row => row.user_id === person.journey_user_id);
      const assessment = gifts.find(row => row.journey_user_id === person.journey_user_id);
      const lessons = syllabus.map(item => {
        const row = findRow(saved, item.course_slug, item.lesson_slug);
        const status = row?.quiz_score === 10 ? "10/10" : row?.reading_confirmed ? "Quiz"
          : row?.watched ? "Lectura" : row?.position_seconds ? "Video" : "Pendiente";
        return { title: item.lesson.title, status, help: !!row?.wants_help };
      });
      return [person.id, {
        lessons, requested: person.contact_requested_at,
        gifts: assessment?.top_gifts?.map((gift: { name: string }) => gift.name) ?? [],
        nextStep: assessment?.next_step,
      }];
    }));
  });
}
