import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent, photoCount } from "@/lib/events";
import Gallery from "@/app/components/Gallery";

export const dynamic = "force-dynamic";

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = getEvent(id);
  if (!event) notFound();

  const count = photoCount(id);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Shared gallery</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {event.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {count} photo{count === 1 ? "" : "s"} · updates live
          </p>
        </div>
        <Link
          href={`/event/${id}/upload`}
          className="brand-gradient rounded-xl px-5 py-3 font-semibold text-white shadow-lg active:scale-[0.98]"
        >
          + Add photos
        </Link>
      </div>

      <Gallery eventId={id} />
    </main>
  );
}
