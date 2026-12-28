"use client";

import Image from "next/image";
import { useState } from "react";
import { EpisodeHeading } from "@/components/episode-heading";
import { SegmentChips } from "@/components/segment-chips";
import { Waveform } from "@/components/waveform";
import { citationKey, type Episode } from "@/lib/citations";

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** Uses the ID from the API, or else the one embedded in the segment URL. */
function getVideoId(episode: Episode): string | null {
  const fromUrl = citationKey(episode.segments[0].url)?.split("@")[0];
  return [episode.id, fromUrl].find((id) => id && VIDEO_ID.test(id)) ?? null;
}

interface EpisodeCardProps {
  episode: Episode;
  number?: number;
  /** Whether the segments of this card are cited in the answer. */
  cited: boolean;
  activeUrl: string | null;
}

export function EpisodeCard({ episode, number, cited, activeUrl }: EpisodeCardProps) {
  const [failed, setFailed] = useState(false);
  const videoId = getVideoId(episode);
  // Segments are sorted by time, so this is the earliest one.
  const first = episode.segments[0];

  return (
    <div className="group flex flex-col gap-4 rounded-xl border border-line bg-surface p-3 sm:flex-row">
      <a
        href={first.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch ${episode.title} from ${first.timestamp} on YouTube`}
        className="group/thumb relative block aspect-video w-full shrink-0 self-start overflow-hidden rounded-lg border border-line bg-canvas sm:w-48"
      >
        {videoId && !failed ? (
          // hqdefault is 4:3 with black bars, which `object-cover` crops away.
          <Image
            src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
            alt=""
            fill
            sizes="(min-width: 640px) 192px, 100vw"
            className="object-cover"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center">
            <Waveform className="h-8 text-muted/50" />
          </span>
        )}

        {/* Play cue */}
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-canvas/40 opacity-0 transition-opacity duration-200 group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100"
        >
          <span className="flex size-10 items-center justify-center rounded-full border border-ink/30 bg-canvas/80">
            <svg viewBox="0 0 16 16" className="size-4 fill-ink">
              <path d="M5 3.5v9l7-4.5z" />
            </svg>
          </span>
        </span>

        {cited && (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-canvas/85 px-1.5 font-mono text-[0.7rem] leading-5 text-accent tabular-nums">
            {episode.segments.length} cited
          </span>
        )}
      </a>

      <div className="flex min-w-0 flex-col gap-3 px-1 pb-1 sm:py-1">
        <EpisodeHeading episode={episode} number={number} />
        <SegmentChips episode={episode} highlighted={cited} activeUrl={activeUrl} />
      </div>
    </div>
  );
}
