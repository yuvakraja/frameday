"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const links = [
  { href: "/events", label: "Events" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/book", label: "Book a demo" },
];

type User = { id: string; name: string; email: string };

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  // Hide the marketing chrome inside the guest upload flow.
  if (pathname?.startsWith("/event/") && pathname.endsWith("/upload")) {
    return null;
  }

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="brand-gradient grid h-8 w-8 place-items-center rounded-lg text-base">
            📸
          </span>
          <span className="font-bold tracking-tight">Frameday</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                isActive(l.href)
                  ? "text-text"
                  : "text-muted hover:text-text"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <span className="ml-1 max-w-[10rem] truncate px-2 text-sm text-muted">
                {user.name}
              </span>
              <button
                onClick={logout}
                className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:border-accent"
              >
                Log out
              </button>
              <Link
                href="/events"
                className="brand-gradient ml-1 rounded-lg px-4 py-2 text-sm font-semibold text-white"
              >
                Create event
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/account"
                className="ml-1 rounded-lg border border-border px-3 py-2 text-sm font-medium transition hover:border-accent"
              >
                Sign in
              </Link>
              <Link
                href="/account?next=/events"
                className="brand-gradient ml-1 rounded-lg px-4 py-2 text-sm font-semibold text-white"
              >
                Create event
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg border border-border p-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <div className="space-y-1">
            <span className="block h-0.5 w-5 bg-text" />
            <span className="block h-0.5 w-5 bg-text" />
            <span className="block h-0.5 w-5 bg-text" />
          </div>
        </button>
      </nav>

      {open && (
        <div className="border-t border-border md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col px-5 py-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-2 py-2.5 text-sm ${
                  isActive(l.href) ? "text-text" : "text-muted"
                }`}
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <button
                onClick={logout}
                className="rounded-lg px-2 py-2.5 text-left text-sm text-muted"
              >
                Log out ({user.name})
              </button>
            ) : (
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2.5 text-sm text-muted"
              >
                Sign in
              </Link>
            )}
            <Link
              href={user ? "/events" : "/account?next=/events"}
              onClick={() => setOpen(false)}
              className="brand-gradient mt-2 rounded-lg px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              Create event
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
