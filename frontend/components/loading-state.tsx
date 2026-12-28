"use client";

import { useEffect, useState } from "react";
import { Waveform } from "@/components/waveform";

// /chat responds in one piece with no progress events, so the stage change is a
// time-based estimate, not a server signal.
const SEARCH_STAGE_MS = 1_200;

const BAR =
  "h-3.5 rounded-sm bg-linear-90 from-line from-35% via-muted/30 to-line to-65% bg-[length:200%_100%] motion-safe:animate-shimmer";

export function LoadingState() {
  const [synthesizing, setSynthesizing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSynthesizing(true), SEARCH_STAGE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="animate-enter rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p role="status" className="mb-6 flex items-center gap-3 text-sm text-muted">
        <Waveform animated className="h-4 text-accent" />
        {synthesizing ? "Synthesizing protocol…" : "Searching transcripts…"}
      </p>
      <div aria-hidden className="flex max-w-[65ch] flex-col gap-4">
        {["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3"].map((width, i) => (
          <div key={i} className={`${width} ${BAR}`} />
        ))}
      </div>
    </div>
  );
}
