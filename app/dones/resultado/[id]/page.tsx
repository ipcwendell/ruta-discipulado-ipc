import { GiftsResultView } from "@/components/GiftsResultView";

export default async function GiftResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <GiftsResultView id={id} />;
}
