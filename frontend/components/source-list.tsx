import type { Episode } from "@/lib/citations";

interface SourceListProps {
  episodes: Episode[];
  episodeNumbers: Map<string, number>;
  highlighted?: boolean;
  /** URL of the segment picked on the timeline. */
  activeUrl: string | null;
}

export function SourceList({
  episodes,
  episodeNumbers,
  highlighted = false,
  activeUrl,
}: SourceListProps) {
  return (
    <ul className="divide-y divide-line">
      {episodes.map((episode, index) => {
        const number = episodeNumbers.get(episode.id);
        return (
          <li
            key={episode.id}
            className="group animate-enter py-4 first:pt-3 last:pb-0"
            style={{ animationDelay: `${120 + index * 70}ms` }}
          >
            <p className="text-[0.95rem] font-medium leading-6">
              {number !== undefined && (
                <span className="mr-2 font-mono text-xs text-muted tabular-nums">{number}</span>
              )}
              {episode.title}
              {/* The raw video ID is secondary: shown on hover or keyboard focus. */}
              <span className="ml-2 font-mono text-xs text-muted opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                {episode.id}
              </span>
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-2">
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
          </li>
        );
      })}
    </ul>
  );
}
