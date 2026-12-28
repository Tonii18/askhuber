"use client";

import { useState } from "react";
import { AnswerText } from "@/components/answer-text";
import { SourcesPanel } from "@/components/sources-panel";
import { citationKey, getCitedKeys, groupByEpisode, toPlainText } from "@/lib/citations";
import type { Source } from "@/types/api";

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2_000);
  }

  const label =
    status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy answer";
  const icon = "transition duration-200";

  return (
    <button
      type="button"
      onClick={copy}
      className={`flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors ${
        status === "copied"
          ? "border-accent/40 text-accent"
          : "border-line text-muted hover:border-muted hover:text-ink"
      }`}
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="size-3.5 fill-none stroke-current"
        strokeWidth="1.5"
      >
        <g className={`origin-center ${icon} ${status === "copied" ? "scale-50 opacity-0" : ""}`}>
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
          <path d="M10.5 3.5v-1h-8v8h1" />
        </g>
        <path
          d="M3 8.5l3.2 3L13 4.5"
          className={`origin-center ${icon} ${status === "copied" ? "" : "scale-50 opacity-0"}`}
        />
      </svg>
      <span aria-live="polite">{label}</span>
    </button>
  );
}

export function AnswerCard({ text, sources }: { text: string; sources: Source[] }) {
  const citedKeys = getCitedKeys(text);

  const allEpisodes = groupByEpisode(sources);
  const episodeNumbers = new Map(
    allEpisodes.length > 1 ? allEpisodes.map((episode, i) => [episode.id, i + 1]) : [],
  );
  const sourceKeys = new Set(
    sources.map((source) => citationKey(source.url)).filter((key) => key !== null),
  );
  return (
    <div className="flex flex-col gap-8">
      <div className="animate-enter rounded-xl border border-line bg-surface p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-line pb-4">
          <h3 className="text-sm font-medium text-muted">Answer</h3>
          <CopyButton text={toPlainText(text)} />
        </div>
        <AnswerText text={text} context={{ sourceKeys, episodeNumbers }} />
        <p className="mt-6 text-sm leading-6 text-muted">
          AI-generated from transcript excerpts. Verify claims at the linked timestamps. This is
          not medical advice.
        </p>
      </div>

      <SourcesPanel sources={sources} citedKeys={citedKeys} />
    </div>
  );
}
