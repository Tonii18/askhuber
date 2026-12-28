import type { Episode } from "@/lib/citations";

interface SegmentChipsProps {
  episode: Episode;
  highlighted?: boolean;
  /** URL of the segment picked on the timeline. */
  activeUrl: string | null;
}

export function SegmentChips({ episode, highlighted = false, activeUrl }: SegmentChipsProps) {
  return (
    <ul className="flex flex-wrap gap-2">
      {episode.segments.map((segment) => (
        <li key={segment.url}>
          <a
            href={segment.url}
            data-segment={segment.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Watch ${episode.title} at ${segment.timestamp} on YouTube`}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs tabular-nums transition duration-300 ${
              segment.url === activeUrl ? "bg-accent/15 ring-2 ring-accent" : ""
            } ${
              highlighted
                ? "border-accent/40 text-accent hover:border-accent hover:bg-accent/10"
                : "border-line text-muted hover:border-muted hover:text-ink"
            }`}
          >
            {segment.timestamp}
            {segment.similarity !== undefined && (
              <span className="text-muted" title="Similarity score">
                · {segment.similarity.toFixed(2)}
              </span>
            )}
            <span aria-hidden>↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
