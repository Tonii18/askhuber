import type { Source } from "@/types/api";

/** Markdown link [label](url); allows one level of brackets in the label. */
export const LINK_PATTERN = /\[((?:[^[\]]|\[[^[\]]*\])+)\]\((https?:\/\/[^\s)]+)\)/g;

/** Identifies video and second, to compare URLs written in different formats. */
export function citationKey(url: string): string | null {
  try {
    const { hostname, pathname, searchParams } = new URL(url);
    const host = hostname.replace(/^(www|m)\./, "");
    const id =
      host === "youtu.be"
        ? pathname.slice(1)
        : host === "youtube.com"
          ? searchParams.get("v")
          : null;
    return id ? `${id}@${parseInt(searchParams.get("t") ?? "0", 10)}` : null;
  } catch {
    return null;
  }
}

export function getCitedKeys(text: string): Set<string> {
  const keys = [...text.matchAll(LINK_PATTERN)].map((match) => citationKey(match[2]));
  return new Set(keys.filter((key) => key !== null));
}

/**
 * The backend does not say whether it found evidence. Its prompt requires a link
 * for every claim, so an answer without citations is treated as unsupported.
 */
export function hasEvidence(text: string, sources: Source[]): boolean {
  return sources.length > 0 && getCitedKeys(text).size > 0;
}

export interface Episode {
  id: string;
  title: string;
  segments: Source[];
}

/** Groups segments by episode, dropping repeats and sorting by time. */
export function groupByEpisode(sources: Source[]): Episode[] {
  const unique = [...new Map(sources.map((s) => [s.url, s])).values()];
  const episodes = new Map<string, Episode>();
  for (const source of unique) {
    const episode = episodes.get(source.youtube_id) ?? {
      id: source.youtube_id,
      title: source.title,
      segments: [],
    };
    episode.segments.push(source);
    episodes.set(source.youtube_id, episode);
  }
  for (const episode of episodes.values()) {
    episode.segments.sort((a, b) => a.start_second - b.start_second);
  }
  return [...episodes.values()];
}

/** Plain-text version of an answer, for the clipboard. */
export function toPlainText(text: string): string {
  return text.replace(LINK_PATTERN, "$1 ($2)").replace(/\*\*(.+?)\*\*/g, "$1");
}
