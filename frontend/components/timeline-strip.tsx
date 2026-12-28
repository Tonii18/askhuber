import type { Episode } from "@/lib/citations";
import type { Source } from "@/types/api";

interface TimelineStripProps {
  episodes: Episode[];
  episodeNumbers: Map<string, number>;
  isCited: (source: Source) => boolean;
  activeUrl: string | null;
  onSelect: (source: Source) => void;
}

export function TimelineStrip({
  episodes,
  episodeNumbers,
  isCited,
  activeUrl,
  onSelect,
}: TimelineStripProps) {
  return (
    <figure className="animate-enter rounded-lg border border-line px-4 py-3">
      <div className="flex flex-col gap-3">
        {episodes.map((episode) => {
          // The API has no episode length: the track ends at the latest retrieved segment.
          const last = episode.segments[episode.segments.length - 1];
          const number = episodeNumbers.get(episode.id);

          return (
            <div key={episode.id} className="flex items-center gap-3" title={episode.title}>
              {number !== undefined && (
                <span className="w-3 font-mono text-xs text-muted tabular-nums">{number}</span>
              )}
              <span className="font-mono text-xs text-muted tabular-nums">0:00</span>
              <div className="relative mx-1.5 h-7 flex-1">
                <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-line" />
                {episode.segments.map((segment) => {
                  const cited = isCited(segment);
                  const label = `${segment.timestamp}, ${cited ? "cited" : "not cited"}: ${episode.title}`;
                  return (
                    <button
                      key={segment.url}
                      type="button"
                      onClick={() => onSelect(segment)}
                      title={label}
                      aria-label={`Show segment at ${label}`}
                      className={`group/mark absolute inset-y-0 flex w-3 -translate-x-1/2 items-center justify-center ${
                        cited ? "z-10" : ""
                      }`}
                      style={{
                        left: `${(segment.start_second / Math.max(last.start_second, 1)) * 100}%`,
                      }}
                    >
                      <span
                        className={`w-[3px] rounded-full transition-transform group-hover/mark:scale-y-125 ${
                          cited ? "h-5 bg-accent" : "h-2.5 bg-muted/60"
                        } ${segment.url === activeUrl ? "scale-y-125 ring-2 ring-accent/50" : ""}`}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="w-11 text-right font-mono text-xs text-muted tabular-nums">
                {last.timestamp}
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="mt-2 text-xs leading-5 text-muted">
        Tall teal marks are cited, short grey marks are not. Each track runs to the latest
        retrieved segment, not the end of the episode.
      </figcaption>
    </figure>
  );
}
