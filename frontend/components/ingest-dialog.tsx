"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { ApiError, ingestVideo } from "@/lib/api";

type Status =
  | { type: "idle" }
  | { type: "loading" }
  | { type: "success"; title: string }
  | { type: "error"; message: string };

// Same pattern as extract_id in ingest.py, to reject bad URLs before sending them.
const YOUTUBE_URL = /(?:v=|youtu\.be\/)[A-Za-z0-9_-]{11}/;

const FIELD =
  "w-full rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm placeholder:text-muted/70";

export function IngestDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const isLoading = status.type === "loading";

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const video_url = String(data.get("video_url")).trim();
    const title = String(data.get("title")).trim();

    if (!YOUTUBE_URL.test(video_url) || !title) {
      setStatus({ type: "error", message: "Enter a valid YouTube video URL and a title." });
      return;
    }

    setStatus({ type: "loading" });
    try {
      // The key only lives in this request: it is never stored or bundled.
      await ingestVideo({ video_url, title }, String(data.get("secret_key")));
      form.reset();
      setStatus({ type: "success", title });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "An unexpected error occurred.";
      setStatus({ type: "error", message });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="shrink-0 rounded-md border border-line px-3 py-1.5 text-sm text-muted transition-colors hover:border-muted hover:text-ink"
      >
        {isLoading ? "Ingesting…" : "Add episode"}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="ingest-title"
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/70"
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="ingest-title" className="text-lg font-semibold">
            Add an episode
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md px-2 py-1 text-sm text-muted hover:text-ink"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            YouTube URL
            <input
              name="video_url"
              type="url"
              required
              placeholder="https://youtube.com/watch?v=…"
              className={FIELD}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            Episode title
            <input name="title" required className={FIELD} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            Secret key
            <input name="secret_key" type="password" required autoComplete="off" className={FIELD} />
          </label>
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-canvas disabled:bg-line disabled:text-muted"
          >
            {isLoading ? "Ingesting…" : "Ingest episode"}
          </button>
        </form>

        <div aria-live="polite" className="text-sm leading-6">
          {isLoading && (
            <p className="mt-4 text-muted">
              This can take a few minutes. You can close this window.
            </p>
          )}
          {status.type === "success" && (
            <p className="mt-4 text-accent">“{status.title}” was ingested.</p>
          )}
          {status.type === "error" && <p className="mt-4 text-danger">{status.message}</p>}
        </div>
      </dialog>
    </>
  );
}
