import { ParticipantAccount } from "@/components/ParticipantAccount";
import { accountsEnabled } from "@/lib/formationServer";
import { formationCourses } from "@/config/courses";

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ curso?: string }> }) {
  const { curso } = await searchParams;
  const course = formationCourses.find(item => item.slug === curso);
  return <ParticipantAccount enabled={accountsEnabled} course={course?.slug} />;
}
