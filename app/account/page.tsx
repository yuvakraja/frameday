"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AccountPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [next, setNext] = useState("/events");

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    if (n && n.startsWith("/")) setNext(n);
    // If already signed in, skip straight ahead.
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) router.replace(next);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <div className="rounded-3xl border border-border bg-panel p-7">
        <div className="mb-6 flex rounded-xl border border-border bg-panel-2 p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={`flex-1 rounded-lg px-3 py-2 font-medium transition ${
                mode === m ? "brand-gradient text-white" : "text-muted"
              }`}
            >
              {m === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <h1 className="text-xl font-bold">
          {mode === "signin" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          An account is required to create and manage events. Your guests never
          need one.
        </p>

        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === "signup" && (
            <input
              required
              value={form.name}
              onChange={update("name")}
              placeholder="Full name"
              className="w-full rounded-xl border border-border bg-panel-2 px-4 py-3 outline-none focus:border-accent"
            />
          )}
          <input
            required
            type="email"
            value={form.email}
            onChange={update("email")}
            placeholder="Email"
            autoComplete="email"
            className="w-full rounded-xl border border-border bg-panel-2 px-4 py-3 outline-none focus:border-accent"
          />
          <input
            required
            type="password"
            value={form.password}
            onChange={update("password")}
            placeholder={mode === "signup" ? "Password (min 8 chars)" : "Password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className="w-full rounded-xl border border-border bg-panel-2 px-4 py-3 outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="brand-gradient w-full rounded-xl px-6 py-3 font-semibold text-white shadow-lg active:scale-[0.99] disabled:opacity-60"
          >
            {loading
              ? "Please wait…"
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        {error && <p className="mt-4 text-sm text-accent-2">{error}</p>}
      </div>
    </main>
  );
}
