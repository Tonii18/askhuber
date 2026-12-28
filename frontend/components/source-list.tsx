import { EpisodeHeading } from "@/components/episode-heading";
import { SegmentChips } from "@/components/segment-chips";
import type { Episode } from "@/lib/citations";

interface SourceListProps {
  episodes: Episode[];
  episodeNumbers: Map<string, number>;
  /** URL of the segment picked on the timeline. */
  activeUrl: string | null;
}

export function SourceList({
  episodes,
  episodeNumbers,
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
            <EpisodeHeading episode={episode} number={number} />
            <div className="mt-2.5">
              <SegmentChips episode={episode} activeUrl={activeUrl} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
