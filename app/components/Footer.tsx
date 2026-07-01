"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/event/") && pathname.endsWith("/upload")) {
    return null;
  }

  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <div className="flex items-center gap-2">
            <span className="brand-gradient grid h-8 w-8 place-items-center rounded-lg text-base">
              📸
            </span>
            <span className="font-bold tracking-tight">Frameday</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">
            Collect every photo from your event in one QR code. No app, no
            accounts for your guests.
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Product</p>
          <ul className="space-y-1.5 text-sm text-muted">
            <li><Link href="/events" className="hover:text-text">Events</Link></li>
            <li><Link href="/pricing" className="hover:text-text">Pricing</Link></li>
            <li><Link href="/book" className="hover:text-text">Book a demo</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold">Company</p>
          <ul className="space-y-1.5 text-sm text-muted">
            <li><Link href="/about" className="hover:text-text">About</Link></li>
            <li><Link href="/account" className="hover:text-text">Account</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted">
          A portfolio demo by Yuvaraja K. · Built with Next.js, Cloudflare R2,
          SQLite & sharp.
        </p>
      </div>
    </footer>
  );
}
