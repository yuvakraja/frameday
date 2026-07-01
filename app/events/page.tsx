import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { listEventsByUser, photoCount } from "@/lib/events";
import CreateEventForm from "../components/CreateEventForm";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const user = await currentUser();

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Sign in to manage events</h1>
        <p className="mt-2 text-muted">
          An account is required to create and manage your events.
        </p>
        <Link
          href="/account?next=/events"
          className="brand-gradient mt-6 inline-block rounded-xl px-6 py-3 font-semibold text-white"
        >
          Sign in or create an account
        </Link>
      </main>
    );
  }

  const events = listEventsByUser(user.id).map((e) => ({
    id: e.id,
    name: e.name,
    createdAt: e.created_at,
    count: photoCount(e.id),
  }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Your events</h1>
      <p className="mt-2 text-muted">
        Signed in as {user.name}. Create a new event or jump back into one.
      </p>

      <div className="mt-8 rounded-2xl border border-border bg-panel p-6">
        <h2 className="mb-3 font-semibold">Create a new event</h2>
        <CreateEventForm />
      </div>

      <div className="mt-10">
        <h2 className="mb-4 font-semibold">
          Your events {events.length > 0 && `(${events.length})`}
        </h2>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
            You haven&apos;t created any events yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((e) => (
              <div
                key={e.id}
                className="flex flex-col rounded-2xl border border-border bg-panel p-5"
              >
                <h3 className="font-semibold">{e.name}</h3>
                <p className="mt-1 text-xs text-muted">
                  {e.count} photo{e.count === 1 ? "" : "s"} ·{" "}
                  {new Date(e.createdAt).toLocaleDateString()}
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <Link
                    href={`/event/${e.id}/manage`}
                    className="brand-gradient rounded-lg px-3 py-1.5 font-medium text-white"
                  >
                    Manage
                  </Link>
                  <Link
                    href={`/event/${e.id}`}
                    className="rounded-lg border border-border px-3 py-1.5"
                  >
                    Gallery
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
