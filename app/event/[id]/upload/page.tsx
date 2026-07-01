import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/events";
import Uploader from "@/app/components/Uploader";

export const dynamic = "force-dynamic";

export default async function UploadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) notFound();

  return (
    <main className="mx-auto max-w-md px-5 py-8">
      <header className="mb-6 text-center">
        <p className="text-sm text-muted">You&apos;re adding photos to</p>
        <h1 className="text-2xl font-bold tracking-tight">{event.name}</h1>
      </header>

      <Uploader eventId={id} galleryHref={`/event/${id}`} />

      <div className="mt-8 text-center text-sm">
        <Link href={`/event/${id}`} className="text-accent underline">
          Skip to the shared gallery →
        </Link>
      </div>
    </main>
  );
}
