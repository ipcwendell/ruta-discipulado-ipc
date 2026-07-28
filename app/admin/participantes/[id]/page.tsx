import { ParticipantProfile } from "@/components/ParticipantProfile";

export default async function ParticipantPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ParticipantProfile id={id} />;
}
