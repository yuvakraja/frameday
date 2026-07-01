import Link from "next/link";
import CreateEventForm from "./components/CreateEventForm";

const steps = [
  {
    icon: "🎟️",
    title: "Create an event",
    body: "Sign in, name your event, and get a unique QR code in seconds.",
  },
  {
    icon: "📱",
    title: "Guests scan & snap",
    body: "Anyone scans the code, takes or picks photos, and uploads. No app to install.",
  },
  {
    icon: "🖼️",
    title: "Watch it fill up",
    body: "Every photo lands in one shared, live gallery everyone can browse and download.",
  },
];

const occasions = [
  { icon: "💍", label: "Weddings" },
  { icon: "🎂", label: "Birthdays" },
  { icon: "🎓", label: "Graduations" },
  { icon: "🏢", label: "Conferences" },
  { icon: "🎉", label: "Parties" },
  { icon: "⚽", label: "Sports days" },
];

const features = [
  {
    icon: "⚡",
    title: "Zero friction for guests",
    body: "No app, no login, no friend requests. A QR code is the entire onboarding — works on any phone's camera.",
  },
  {
    icon: "🟢",
    title: "Live shared gallery",
    body: "Photos appear for everyone in real time. Relive the night as it happens, from any device.",
  },
  {
    icon: "🏷️",
    title: "Tags & smart filtering",
    body: "Guests tag their shots; you filter the gallery by person or moment in one tap.",
  },
  {
    icon: "⬇️",
    title: "Download everything",
    body: "Grab the whole event as a zip — or just one guest's photos — in full resolution.",
  },
  {
    icon: "🛡️",
    title: "You stay in control",
    body: "A private organizer key lets you remove anything that shouldn't be there. Guests can only add.",
  },
  {
    icon: "☁️",
    title: "Reliable cloud storage",
    body: "Every photo is optimised and stored safely in Frameday Cloud, with a dedicated space per event.",
  },
];

const stats = [
  { k: "30s", label: "to set up an event" },
  { k: "0", label: "apps guests install" },
  { k: "100%", label: "of the candids, in one place" },
];

const testimonials = [
  {
    quote:
      "We got over 600 photos from our wedding guests — shots our photographer never could have caught. Setup took a minute.",
    name: "Priya & Arjun",
    role: "Wedding, June 2026",
  },
  {
    quote:
      "Put the QR on every table at our conference. By the closing keynote the gallery was buzzing. Attendees loved it.",
    name: "Daniel O.",
    role: "Event organizer",
  },
  {
    quote:
      "My daughter's birthday photos used to live on ten different phones. Now they're all in one album we can actually download.",
    name: "Meera S.",
    role: "Birthday party",
  },
];

const faqs = [
  {
    q: "Do my guests need an account or an app?",
    a: "No. Guests just scan the QR code and upload from their browser. Only the organizer needs an account.",
  },
  {
    q: "Where are the photos stored?",
    a: "In Frameday Cloud (Cloudflare R2), with a private space dedicated to each event. Images are served through the app, so your gallery link stays unguessable.",
  },
  {
    q: "Can I remove a photo?",
    a: "Yes. As the organizer you get a private key that lets you delete any photo from the gallery. Guests can only add.",
  },
  {
    q: "How do guests get their photos back?",
    a: "Anyone can open the shared gallery and download a single photo, one guest's photos, or the whole event as a zip.",
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-panel px-3 py-1 text-xs text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> No app · No
          guest accounts
        </div>
        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Collect every photo from your event,{" "}
          <span className="brand-text">in one QR code.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-muted">
          Your guests already have the best candids. Frameday gives them a code
          to scan and a place to drop every shot — so nothing gets lost in a
          hundred camera rolls.
        </p>
        <div className="mt-8">
          <CreateEventForm />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {occasions.map((o) => (
            <span
              key={o.label}
              className="rounded-full border border-border bg-panel px-3 py-1.5 text-sm text-muted"
            >
              {o.icon} {o.label}
            </span>
          ))}
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y border-border bg-panel/50">
        <div className="mx-auto grid max-w-6xl grid-cols-3 gap-4 px-5 py-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="brand-text text-3xl font-extrabold sm:text-4xl">
                {s.k}
              </div>
              <div className="mt-1 text-xs text-muted sm:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Three steps, start to share
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="rounded-2xl border border-border bg-panel p-6"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{s.icon}</span>
                <span className="text-sm font-semibold text-muted">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-10">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Everything you need to capture the day
        </h2>
        <p className="mt-2 max-w-2xl text-muted">
          Frameday handles the messy parts — onboarding, uploads, storage,
          downloads — so you can just enjoy the event.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-border bg-panel p-6"
            >
              <div className="text-2xl">{f.icon}</div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-5 py-14">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Loved by hosts everywhere
        </h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-2xl border border-border bg-panel p-6"
            >
              <div className="text-accent">★★★★★</div>
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold">{t.name}</span>
                <span className="block text-muted">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 py-14">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Frequently asked
        </h2>
        <div className="mt-8 space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-border bg-panel p-5"
            >
              <summary className="cursor-pointer list-none font-medium marker:content-none">
                <span className="flex items-center justify-between gap-3">
                  {f.q}
                  <span className="text-muted transition group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="brand-gradient overflow-hidden rounded-3xl p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready for your next event?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-white/85">
            Spin up a gallery in under a minute. Free to start.
          </p>
          <Link
            href="/events"
            className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-[var(--bg)]"
          >
            Create your event
          </Link>
        </div>
      </section>
    </main>
  );
}
