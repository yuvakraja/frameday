"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function QRCard({
  url,
  label = "Scan to upload photos",
}: {
  url: string;
  label?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 640,
      margin: 2,
      color: { dark: "#0b0b0f", light: "#ffffff" },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(null));
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-panel p-5 text-center">
      <div className="mx-auto w-fit rounded-xl bg-white p-3">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt="QR code" width={220} height={220} />
        ) : (
          <div className="h-[220px] w-[220px] animate-pulse rounded bg-neutral-200" />
        )}
      </div>
      <p className="mt-4 font-medium">{label}</p>
      <div className="mt-3 flex items-stretch gap-2">
        <input
          readOnly
          value={url}
          className="min-w-0 flex-1 truncate rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm text-muted"
        />
        <button
          onClick={copy}
          className="shrink-0 rounded-lg border border-border bg-panel-2 px-3 py-2 text-sm font-medium transition hover:border-accent"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
