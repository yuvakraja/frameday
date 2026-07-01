"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import QRCard from "@/app/components/QRCard";
import Gallery from "@/app/components/Gallery";

export default function ManagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [name, setName] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [key, setKey] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);

    // Organizer key: prefer the URL, fall back to this device's storage.
    const fromUrl = new URLSearchParams(window.location.search).get("key");
    const stored = localStorage.getItem(`frameday:key:${id}`);
    const resolved = fromUrl ?? stored;
    if (fromUrl) {
      try {
        localStorage.setItem(`frameday:key:${id}`, fromUrl);
      } catch {
        /* ignore */
      }
    }
    setKey(resolved);

    fetch(`/api/events/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setName(d?.name ?? "Event"))
      .catch(() => setName("Event"));
  }, [id]);

  const uploadUrl = origin ? `${origin}/event/${id}/upload` : "";
  const galleryUrl = origin ? `${origin}/event/${id}` : "";

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <header className="mb-6">
        <p className="text-sm text-muted">Organizer dashboard</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {name ?? "Loading…"}
        </h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          {uploadUrl && <QRCard url={uploadUrl} />}

          <div className="rounded-2xl border border-border bg-panel p-5 text-sm">
            <p className="font-medium">Where photos are saved</p>
            <p className="mt-1 text-muted">
              <span className="text-text">Frameday Cloud</span> — a private
              space dedicated to this event.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-panel p-5 text-sm">
            <p className="font-medium">Share the gallery</p>
            <Link
              href={`/event/${id}`}
              className="mt-1 block break-all text-accent underline"
            >
              {galleryUrl || `/event/${id}`}
            </Link>
            <p className="mt-4 rounded-lg bg-panel-2 p-3 text-muted">
              Keep this page&apos;s link to manage photos. The{" "}
              <span className="text-text">organizer key</span> lets you remove
              photos — it&apos;s saved on this device.
              {!key && (
                <span className="mt-2 block text-accent-2">
                  No key found here — open the link you got when creating the
                  event to enable moderation.
                </span>
              )}
            </p>
          </div>
        </aside>

        <section>
          <h2 className="mb-3 font-semibold">
            Shared gallery {key && <span className="text-muted">· tap a photo to remove</span>}
          </h2>
          <Gallery eventId={id} organizerKey={key} />
        </section>
      </div>
    </main>
  );
}
