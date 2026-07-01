import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Frameday",
  description: "Why Frameday exists and how it works.",
};

const facts = [
  { k: "0", label: "apps your guests install" },
  { k: "1", label: "QR code per event" },
  { k: "∞", label: "memories collected" },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight">
        Every guest is a photographer.
      </h1>
      <p className="mt-5 text-lg text-muted">
        The best photos from any event aren&apos;t on the official camera —
        they&apos;re scattered across a hundred phones that go home and never get
        shared. Frameday fixes that with the simplest tool possible: a QR code.
      </p>

      <div className="my-10 grid grid-cols-3 gap-4">
        {facts.map((f) => (
          <div
            key={f.label}
            className="rounded-2xl border border-border bg-panel p-5 text-center"
          >
            <div className="brand-text text-3xl font-extrabold">{f.k}</div>
            <div className="mt-1 text-xs text-muted">{f.label}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-bold">How it works</h2>
      <p className="mt-3 text-muted">
        Organizers create an event and print or display its QR code. Guests scan
        it, snap or pick photos, and upload them straight from their browser —
        no install, no login. Everything streams into one live shared gallery
        that anyone can browse, filter by who took what, and download in a click.
      </p>

      <h2 className="mt-8 text-xl font-bold">Built to be reliable</h2>
      <p className="mt-3 text-muted">
        Photos are auto-rotated and optimised on the way in, then stored in
        Frameday Cloud (Cloudflare R2) with a dedicated space per event. The
        gallery stays fast on mobile data thanks to lightweight thumbnails, and
        organizers can moderate anything that shouldn&apos;t be there.
      </p>

      <div className="mt-10 rounded-2xl border border-border bg-panel p-6">
        <p className="text-sm text-muted">
          Frameday is a portfolio project demonstrating a full mobile-first web
          app: QR onboarding, camera uploads, image processing, object storage,
          and a live gallery.
        </p>
        <Link
          href="/events"
          className="brand-gradient mt-4 inline-block rounded-xl px-5 py-3 font-semibold text-white"
        >
          Try it now
        </Link>
      </div>
    </main>
  );
}
