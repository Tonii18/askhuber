import type { ReactNode } from "react";
import { LINK_PATTERN, citationKey } from "@/lib/citations";

export interface CitationContext {
  /** Citation keys of the returned sources. */
  sourceKeys: Set<string>;
  /** Episode number by video ID; empty when there is a single episode. */
  episodeNumbers: Map<string, number>;
}

function Citation({ label, url, context }: { label: string; url: string; context: CitationContext }) {
  const key = citationKey(url);
  const verified = key !== null && context.sourceKeys.has(key);
  const number = key === null ? undefined : context.episodeNumbers.get(key.split("@")[0]);
  // The backend asks for the "Title - 11:52" format.
  const match = label.match(/^(.*?)\s*[-–—]\s*(\d+(?::\d{2})+)$/);
  const description = `${label}${verified ? "" : " (not among the retrieved sources)"}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={description}
      aria-label={description}
      className={`mx-0.5 inline-block rounded border px-1.5 align-baseline font-mono text-xs leading-5 tabular-nums transition-colors ${
        verified
          ? "border-accent/30 text-accent hover:border-accent hover:bg-accent/10"
          : "border-dashed border-line text-muted hover:text-ink"
      }`}
    >
      {number !== undefined && <span className="mr-1.5 text-muted">{number}</span>}
      {match ? match[2] : label}
    </a>
  );
}

function renderEmphasis(text: string): ReactNode[] {
  // With two capture groups, split yields: text, bold, italic, text...
  return text.split(/\*\*(.+?)\*\*|\*(\S.*?)\*/g).map((part, i) => {
    if (!part || i % 3 === 0) return part;
    return i % 3 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <em key={i}>{part}</em>
    );
  });
}

function renderInline(text: string, context: CitationContext): ReactNode[] {
  // With two capture groups, split yields: text, label, url, text...
  const parts = text.split(LINK_PATTERN);

  return parts.map((part, i) => {
    if (i % 3 === 0) return <span key={i}>{renderEmphasis(part)}</span>;
    if (i % 3 === 2) return null;
    return <Citation key={i} label={part} url={parts[i + 1]} context={context} />;
  });
}

/** Renders paragraphs, bullets, bold, italics and links; other Markdown stays as text. */
export function AnswerText({ text, context }: { text: string; context: CitationContext }) {
  const lines = text.split("\n").filter((line) => line.trim());

  return (
    <div className="flex max-w-[65ch] flex-col gap-4 text-[1.0625rem] leading-[1.8] wrap-break-word">
      {lines.map((line, i) => {
        const bullet = line.match(/^\s*[*-]\s+(.*)$/);
        return bullet ? (
          <p key={i} className="relative pl-5">
            <span aria-hidden className="absolute left-0 top-[0.9em] h-px w-2.5 bg-muted" />
            {renderInline(bullet[1], context)}
          </p>
        ) : (
          <p key={i}>{renderInline(line, context)}</p>
        );
      })}
    </div>
  );
}
