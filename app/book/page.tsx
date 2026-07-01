"use client";

import { useState } from "react";

export default function BookPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    eventType: "Wedding",
    date: "",
    message: "",
  });

  function update(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    // Portfolio demo: no backend wired — acknowledge locally.
    setSent(true);
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="text-4xl font-extrabold tracking-tight">Book a demo</h1>
      <p className="mt-3 text-muted">
        Planning something big? Tell us about your event and we&apos;ll show you
        how Frameday keeps every photo in one place.
      </p>

      {sent ? (
        <div className="mt-8 rounded-2xl border border-accent/40 bg-accent/10 p-8 text-center">
          <p className="text-3xl">✅</p>
          <h2 className="mt-3 text-xl font-bold">Thanks, {form.name || "there"}!</h2>
          <p className="mt-2 text-muted">
            We&apos;ve got your request{form.date && ` for ${form.date}`}. In the
            real product we&apos;d email {form.email || "you"} to schedule.
          </p>
          <button
            onClick={() => setSent(false)}
            className="mt-5 rounded-xl border border-border px-5 py-2.5 text-sm"
          >
            Send another
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Your name">
              <input
                required
                value={form.name}
                onChange={update("name")}
                className="input"
                placeholder="Alex Morgan"
              />
            </Field>
            <Field label="Email">
              <input
                required
                type="email"
                value={form.email}
                onChange={update("email")}
                className="input"
                placeholder="alex@example.com"
              />
            </Field>
            <Field label="Event type">
              <select value={form.eventType} onChange={update("eventType")} className="input">
                {["Wedding", "Birthday", "Corporate", "Conference", "Other"].map(
                  (o) => (
                    <option key={o} className="bg-panel">
                      {o}
                    </option>
                  ),
                )}
              </select>
            </Field>
            <Field label="Event date">
              <input type="date" value={form.date} onChange={update("date")} className="input" />
            </Field>
          </div>
          <Field label="Anything we should know?">
            <textarea
              value={form.message}
              onChange={update("message")}
              rows={4}
              className="input resize-none"
              placeholder="Expected guests, venue, what you're hoping for…"
            />
          </Field>
          <button
            type="submit"
            className="brand-gradient w-full rounded-xl px-6 py-3 font-semibold text-white shadow-lg active:scale-[0.99]"
          >
            Request demo
          </button>
        </form>
      )}

      <style>{`
        .input {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid var(--border);
          background: var(--panel);
          padding: 0.65rem 0.9rem;
          outline: none;
        }
        .input:focus { border-color: var(--accent); }
      `}</style>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-muted">{label}</span>
      {children}
    </label>
  );
}
