"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateEventForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (res.status === 401) {
        router.push("/account?next=/events");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create event");

      // Remember the organizer key + a pointer to the event on this device.
      try {
        localStorage.setItem(`frameday:key:${data.id}`, data.organizerKey);
        const mine = JSON.parse(localStorage.getItem("frameday:events") || "[]");
        localStorage.setItem(
          "frameday:events",
          JSON.stringify([
            { id: data.id, name: data.name, createdAt: data.createdAt },
            ...mine.filter((e: { id: string }) => e.id !== data.id),
          ]),
        );
      } catch {
        /* private mode — key still in URL */
      }
      router.push(`/event/${data.id}/manage?key=${data.organizerKey}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <label className="mb-2 block text-sm font-medium text-muted">
        Event name
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Priya & Arjun's Wedding"
          maxLength={120}
          className="flex-1 rounded-xl border border-border bg-panel px-4 py-3 text-text outline-none placeholder:text-muted/60 focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading}
          className="brand-gradient rounded-xl px-6 py-3 font-semibold text-white shadow-lg transition active:scale-[0.98] disabled:opacity-60"
        >
          {loading ? "Creating…" : "Create event"}
        </button>
      </div>
      {error && <p className="mt-3 text-sm text-accent-2">{error}</p>}
      <p className="mt-3 text-sm text-muted">
        You&apos;ll get a QR code and a shareable gallery link. Your guests
        won&apos;t need an account — they just scan and upload.
      </p>
    </form>
  );
}
