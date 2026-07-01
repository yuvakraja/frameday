"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Photo = {
  id: string;
  width: number;
  height: number;
  uploader: string | null;
  caption: string | null;
  tags: string[];
  createdAt: number;
};

type Facets = { uploaders: string[]; tags: string[] };

export default function Gallery({
  eventId,
  organizerKey = null,
  pollMs = 5000,
}: {
  eventId: string;
  organizerKey?: string | null;
  pollMs?: number;
}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [facets, setFacets] = useState<Facets>({ uploaders: [], tags: [] });
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [uploader, setUploader] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${eventId}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setPhotos(data.photos ?? []);
      setFacets(data.facets ?? { uploaders: [], tags: [] });
    } finally {
      setLoaded(true);
    }
  }, [eventId]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, pollMs);
    return () => clearInterval(t);
  }, [refresh, pollMs]);

  const filtered = useMemo(
    () =>
      photos.filter(
        (p) =>
          (!uploader || p.uploader === uploader) &&
          (!tag || p.tags.includes(tag)),
      ),
    [photos, uploader, tag],
  );

  // Keyboard navigation for the lightbox (over the filtered list).
  useEffect(() => {
    if (active === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight")
        setActive((a) => (a === null ? a : Math.min(a + 1, filtered.length - 1)));
      if (e.key === "ArrowLeft")
        setActive((a) => (a === null ? a : Math.max(a - 1, 0)));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, filtered.length]);

  async function remove(id: string) {
    if (!organizerKey) return;
    if (!confirm("Remove this photo from the gallery?")) return;
    const res = await fetch(`/api/photos/${id}`, {
      method: "DELETE",
      headers: { "x-organizer-key": organizerKey },
    });
    if (res.ok) {
      setActive(null);
      setPhotos((p) => p.filter((x) => x.id !== id));
    }
  }

  const downloadHref = useMemo(() => {
    const qs = new URLSearchParams();
    if (uploader) qs.set("uploader", uploader);
    if (tag) qs.set("tag", tag);
    const q = qs.toString();
    return `/api/events/${eventId}/download${q ? `?${q}` : ""}`;
  }, [eventId, uploader, tag]);

  const hasFilters = facets.uploaders.length > 0 || facets.tags.length > 0;
  const current = active !== null ? filtered[active] : null;

  return (
    <>
      {(hasFilters || photos.length > 0) && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {facets.uploaders.length > 0 && (
            <Select
              label="Who"
              value={uploader}
              options={facets.uploaders}
              onChange={(v) => {
                setUploader(v);
                setActive(null);
              }}
            />
          )}
          {facets.tags.length > 0 && (
            <Select
              label="Tag"
              value={tag}
              options={facets.tags}
              onChange={(v) => {
                setTag(v);
                setActive(null);
              }}
            />
          )}
          {(uploader || tag) && (
            <button
              onClick={() => {
                setUploader(null);
                setTag(null);
              }}
              className="rounded-lg px-2 py-1.5 text-sm text-muted underline"
            >
              Clear
            </button>
          )}
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-muted">
              {filtered.length} photo{filtered.length === 1 ? "" : "s"}
            </span>
            {filtered.length > 0 && (
              <a
                href={downloadHref}
                className="rounded-lg border border-border bg-panel px-3 py-1.5 text-sm font-medium transition hover:border-accent"
              >
                ⬇ Download {uploader || tag ? "these" : "all"}
              </a>
            )}
          </div>
        </div>
      )}

      {loaded && filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          {photos.length === 0
            ? "No photos yet. Be the first to share one!"
            : "No photos match this filter."}
        </div>
      ) : (
        <div className="masonry">
          {filtered.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActive(i)}
              className="block w-full overflow-hidden rounded-xl border border-border bg-panel"
              style={{
                aspectRatio:
                  p.width && p.height ? `${p.width}/${p.height}` : undefined,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/photos/${p.id}?size=thumb`}
                alt={p.caption ?? "Event photo"}
                loading="lazy"
                className="h-full w-full object-cover transition hover:opacity-90"
              />
            </button>
          ))}
        </div>
      )}

      {current && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setActive(null)}
        >
          <div
            className="relative max-h-full max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/photos/${current.id}`}
              alt={current.caption ?? "Event photo"}
              className="max-h-[78vh] w-auto rounded-lg object-contain"
            />
            <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted">
              <span>
                {current.uploader ? `Shared by ${current.uploader}` : "Anonymous"}
              </span>
              <span>
                {active! + 1} / {filtered.length}
              </span>
            </div>
            {current.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {current.tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTag(t);
                      setActive(null);
                    }}
                    className="rounded-full bg-panel-2 px-2.5 py-0.5 text-xs text-muted hover:text-text"
                  >
                    #{t}
                  </button>
                ))}
              </div>
            )}
            <a
              href={`/api/photos/${current.id}`}
              download
              className="absolute left-3 top-3 rounded-lg bg-black/60 px-3 py-1.5 text-sm text-white"
            >
              ⬇ Download
            </a>
            {organizerKey && (
              <button
                onClick={() => remove(current.id)}
                className="absolute right-3 top-3 rounded-lg bg-accent-2/90 px-3 py-1.5 text-sm font-medium text-white"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: string[];
  onChange: (v: string | null) => void;
}) {
  return (
    <label className="flex items-center gap-1.5 rounded-lg border border-border bg-panel px-2 py-1.5 text-sm">
      <span className="text-muted">{label}:</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="bg-transparent outline-none"
      >
        <option value="">All</option>
        {options.map((o) => (
          <option key={o} value={o} className="bg-panel">
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
