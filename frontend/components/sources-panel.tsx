"use client";

import { useEffect, useRef, useState } from "react";
import { EpisodeCard } from "@/components/episode-card";
import { SourceList } from "@/components/source-list";
import { TimelineStrip } from "@/components/timeline-strip";
import { citationKey, groupByEpisode, type Episode } from "@/lib/citations";
import type { Source } from "@/types/api";

const EXPAND_MS = 300;
const HIGHLIGHT_MS = 2_000;

interface SourcesPanelProps {
  sources: Source[];
  /** Citation keys found in the answer; empty when there is no supported answer. */
  citedKeys: Set<string>;
}

export function SourcesPanel({ sources, citedKeys }: SourcesPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (sources.length === 0) return null;

  const isCited = (source: Source) => citedKeys.has(citationKey(source.url) ?? "");
  const all = groupByEpisode(sources);
  const episodeNumbers = new Map(
    all.length > 1 ? all.map((episode, i) => [episode.id, i + 1]) : [],
  );
  const cited = groupByEpisode(sources.filter(isCited));
  const others = groupByEpisode(sources.filter((source) => !isCited(source)));
  const otherCount = others.reduce((total, e) => total + e.segments.length, 0);
  // Without citations there is nothing to prioritise, so the segments are listed openly.
  const collapsible = cited.length > 0;

  function select(source: Source) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const opening = collapsible && !expanded && !isCited(source);
    if (opening) setExpanded(true);
    setActiveUrl(source.url);

    timers.current.forEach(clearTimeout);
    timers.current = [
      // Wait for the panel to open, so the scroll target is in its final position.
      setTimeout(
        () => {
          const link = panelRef.current?.querySelector<HTMLElement>(
            `[data-segment="${CSS.escape(source.url)}"]`,
          );
          link?.focus({ preventScroll: true });
          link?.scrollIntoView({ block: "center", behavior: reducedMotion ? "auto" : "smooth" });
        },
        opening && !reducedMotion ? EXPAND_MS : 0,
      ),
      setTimeout(() => setActiveUrl(null), HIGHLIGHT_MS),
    ];
  }

  const listProps = { episodeNumbers, activeUrl };

  function renderCards(episodes: Episode[], highlighted: boolean) {
    return (
      <ul className="flex flex-col gap-3">
        {episodes.map((episode, index) => (
          <li
            key={episode.id}
            className="animate-enter"
            style={{ animationDelay: `${120 + index * 70}ms` }}
          >
            <EpisodeCard
              episode={episode}
              number={episodeNumbers.get(episode.id)}
              cited={highlighted}
              activeUrl={activeUrl}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div ref={panelRef} className="flex flex-col gap-5">
      <h3 className="-mb-2 text-sm font-semibold">
        {collapsible ? "Cited sources" : "Closest retrieved segments"}
      </h3>
      <TimelineStrip
        episodes={all}
        episodeNumbers={episodeNumbers}
        isCited={isCited}
        activeUrl={activeUrl}
        onSelect={select}
      />

      {collapsible ? (
        <>
          {renderCards(cited, true)}
          {otherCount > 0 && (
            <div className="border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setExpanded((open) => !open)}
                aria-expanded={expanded}
                aria-controls="other-segments"
                className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
              >
                <span
                  aria-hidden
                  className={`inline-block transition-transform duration-300 ${expanded ? "rotate-90" : ""}`}
                >
                  ›
                </span>
                Additional retrieved segments
                <span className="tabular-nums">({otherCount})</span>
              </button>
              <div
                id="other-segments"
                inert={!expanded}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  {/* Padding keeps focus rings from being clipped. */}
                  <div className="p-1">
                    <SourceList {...listProps} episodes={others} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        renderCards(all, false)
      )}
    </div>
  );
}
