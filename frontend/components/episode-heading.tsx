import type { Episode } from "@/lib/citations";

export function EpisodeHeading({ episode, number }: { episode: Episode; number?: number }) {
  return (
    <p className="text-[0.95rem] font-medium leading-6 wrap-break-word">
      {number !== undefined && (
        <span className="mr-2 font-mono text-xs text-muted tabular-nums">{number}</span>
      )}
      {episode.title}
      {/* The raw video ID is secondary: shown on hover or keyboard focus. */}
      <span className="ml-2 font-mono text-xs text-muted opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        {episode.id}
      </span>
    </p>
  );
}
