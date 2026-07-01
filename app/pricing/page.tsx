import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — Frameday",
  description: "Simple pricing for events of every size.",
};

const tiers = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    tagline: "Perfect for a single small gathering.",
    features: [
      "1 active event",
      "Up to 100 photos",
      "QR code & shared gallery",
      "Download all as a zip",
    ],
    cta: "Start free",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "per event",
    tagline: "Weddings, parties, and big days.",
    features: [
      "Unlimited photos",
      "Tags & filter by guest",
      "Custom event cover",
      "Photos kept for 1 year",
      "Priority processing",
    ],
    cta: "Choose Pro",
    highlight: true,
  },
  {
    name: "Business",
    price: "Custom",
    cadence: "annual",
    tagline: "Agencies & recurring events.",
    features: [
      "Unlimited events",
      "Team organizers",
      "Branded galleries",
      "Bring your own storage",
      "SLA & support",
    ],
    cta: "Talk to us",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight">
          Simple pricing for every event
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Start free. Upgrade only when your event needs more. No subscriptions
          for your guests, ever.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={`flex flex-col rounded-3xl border p-7 ${
              t.highlight
                ? "border-accent bg-accent/10"
                : "border-border bg-panel"
            }`}
          >
            {t.highlight && (
              <span className="mb-3 w-fit rounded-full bg-accent px-3 py-1 text-xs font-semibold text-white">
                Most popular
              </span>
            )}
            <h2 className="text-lg font-semibold">{t.name}</h2>
            <div className="mt-2 flex items-end gap-1">
              <span className="text-4xl font-extrabold">{t.price}</span>
              <span className="mb-1 text-sm text-muted">/ {t.cadence}</span>
            </div>
            <p className="mt-2 text-sm text-muted">{t.tagline}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <span className="text-accent">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link
              href={t.name === "Business" ? "/book" : "/events"}
              className={`mt-7 rounded-xl px-5 py-3 text-center font-semibold transition ${
                t.highlight
                  ? "brand-gradient text-white"
                  : "border border-border hover:border-accent"
              }`}
            >
              {t.cta}
            </Link>
          </div>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-muted">
        Prices shown are illustrative for this portfolio demo.
      </p>
    </main>
  );
}
