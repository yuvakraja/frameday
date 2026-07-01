"use client";

import { useRef, useState } from "react";

type Selected = { file: File; url: string };

export default function Uploader({
  eventId,
  galleryHref,
}: {
  eventId: string;
  galleryHref: string;
}) {
  const [uploader, setUploader] = useState("");
  const [tags, setTags] = useState("");
  const [items, setItems] = useState<Selected[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLInputElement>(null);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = Array.from(list)
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => ({ file: f, url: URL.createObjectURL(f) }));
    setItems((prev) => [...prev, ...next]);
  }

  function removeAt(i: number) {
    setItems((prev) => {
      URL.revokeObjectURL(prev[i].url);
      return prev.filter((_, idx) => idx !== i);
    });
  }

  function upload() {
    if (items.length === 0) return;
    setError(null);
    setProgress(0);

    const form = new FormData();
    if (uploader.trim()) form.set("uploader", uploader.trim());
    if (tags.trim()) form.set("tags", tags.trim());
    items.forEach((it) => form.append("files", it.file));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/events/${eventId}/photos`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText || "{}");
        setDone((d) => d + (res.created?.length ?? 0));
        items.forEach((it) => URL.revokeObjectURL(it.url));
        setItems([]);
        if (res.errors?.length) setError(res.errors.join("\n"));
      } else {
        setError("Upload failed. Please try again.");
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setError("Network error. Please try again.");
    };
    xhr.send(form);
  }

  const busy = progress !== null;

  return (
    <div className="space-y-5">
      {done > 0 && (
        <div className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-center">
          <p className="font-semibold">
            🎉 {done} photo{done === 1 ? "" : "s"} shared — thank you!
          </p>
          <a
            href={galleryHref}
            className="mt-1 inline-block text-sm text-accent underline"
          >
            View the shared gallery →
          </a>
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-muted">
          Your name (optional)
        </label>
        <input
          value={uploader}
          onChange={(e) => setUploader(e.target.value)}
          placeholder="So everyone knows who shared it"
          maxLength={60}
          className="w-full rounded-xl border border-border bg-panel px-4 py-3 outline-none placeholder:text-muted/60 focus:border-accent"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-muted">
          Tags (optional)
        </label>
        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="ceremony, dance, family — comma separated"
          className="w-full rounded-xl border border-border bg-panel px-4 py-3 outline-none placeholder:text-muted/60 focus:border-accent"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => cameraRef.current?.click()}
          className="brand-gradient rounded-xl px-4 py-4 font-semibold text-white shadow-lg active:scale-[0.98]"
        >
          📷 Take photo
        </button>
        <button
          onClick={() => libraryRef.current?.click()}
          className="rounded-xl border border-border bg-panel px-4 py-4 font-semibold active:scale-[0.98]"
        >
          🖼️ Choose photos
        </button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <input
          ref={libraryRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {items.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {items.map((it, i) => (
              <div key={it.url} className="group relative aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={it.url}
                  alt=""
                  className="h-full w-full rounded-lg object-cover"
                />
                <button
                  onClick={() => removeAt(i)}
                  className="absolute right-1 top-1 rounded-full bg-black/70 px-2 text-sm leading-6 text-white"
                  aria-label="Remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={upload}
            disabled={busy}
            className="brand-gradient w-full rounded-xl px-4 py-4 font-semibold text-white shadow-lg active:scale-[0.98] disabled:opacity-60"
          >
            {busy
              ? `Uploading… ${progress}%`
              : `Upload ${items.length} photo${items.length === 1 ? "" : "s"}`}
          </button>

          {busy && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-panel-2">
              <div
                className="brand-gradient h-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </>
      )}

      {error && (
        <p className="whitespace-pre-line text-sm text-accent-2">{error}</p>
      )}
    </div>
  );
}
