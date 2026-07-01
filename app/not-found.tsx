import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-items-center px-5 text-center">
      <div>
        <p className="text-5xl">🔍</p>
        <h1 className="mt-4 text-2xl font-bold">Event not found</h1>
        <p className="mt-2 text-muted">
          This event link may have expired or never existed.
        </p>
        <Link
          href="/"
          className="brand-gradient mt-6 inline-block rounded-xl px-6 py-3 font-semibold text-white"
        >
          Create a new event
        </Link>
      </div>
    </main>
  );
}
