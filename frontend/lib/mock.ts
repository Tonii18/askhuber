import type { ChatResponse, Source } from "@/types/api";

function mockSource(
  title: string,
  youtube_id: string,
  start_second: number,
  similarity: number,
): Source {
  const minutes = Math.floor(start_second / 60);
  const seconds = String(start_second % 60).padStart(2, "0");
  return {
    title,
    youtube_id,
    start_second,
    timestamp: `${minutes}:${seconds}`,
    url: `https://youtube.com/watch?v=${youtube_id}&t=${start_second}s`,
    similarity,
  };
}

const sources: Source[] = [
  mockSource("Sample episode on sleep", "sample_0001", 1731, 0.84),
  mockSource("Sample episode on sleep", "sample_0001", 1769, 0.79),
  mockSource("Sample episode on morning light", "sample_0002", 245, 0.71),
  mockSource("Sample episode on sleep", "sample_0001", 712, 0.66),
  mockSource("Sample episode on temperature", "sample_0003", 4210, 0.63),
];

function cite(source: Source): string {
  return `[${source.title} - ${source.timestamp}](${source.url})`;
}

export const mockChatResponse: ChatResponse = {
  response: `Placeholder text for design review: the episode describes REM sleep as the stage with the **most vivid dreaming** (${cite(sources[0])}).

Points mentioned:

* **Schedule:** keep a consistent wake-up time (${cite(sources[1])}).
* **Light:** get *outdoor* light soon after waking (${cite(sources[2])}).`,
  source: sources,
};

export const mockNoEvidenceResponse: ChatResponse = {
  response: "This topic is not mentioned in the available episodes.",
  source: sources.slice(2),
};
