"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { AnswerCard } from "@/components/answer-card";
import { LoadingState } from "@/components/loading-state";
import { NoEvidence } from "@/components/no-evidence";
import { SourcesPanel } from "@/components/sources-panel";
import { ApiError, askQuestion } from "@/lib/api";
import { hasEvidence } from "@/lib/citations";
import type { ChatResponse } from "@/types/api";

type State =
  | { status: "idle" }
  | { status: "loading"; question: string }
  | { status: "error"; question: string; message: string }
  | { status: "success"; question: string; data: ChatResponse };

const EXAMPLES = [
  "How did Tony Hawk break a femur?",
  "What is said about REM sleep and dreams?",
  "What helps with long-term persistence?",
];

function Result({ data, onRephrase }: { data: ChatResponse; onRephrase: () => void }) {
  const text = data.response?.trim() ?? "";

  if (hasEvidence(text, data.source)) {
    return <AnswerCard text={text} sources={data.source} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <NoEvidence detail={text} onRephrase={onRephrase} />
      <SourcesPanel sources={data.source} citedKeys={new Set()} />
    </div>
  );
}

export function ChatView() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const inputRef = useRef<HTMLInputElement>(null);
  // Lets a reset discard the response of a request that is still in flight.
  const requestRef = useRef(0);
  const isLoading = state.status === "loading";
  const canSubmit = question.trim().length > 0 && !isLoading;

  async function ask(text: string) {
    const request = ++requestRef.current;
    setState({ status: "loading", question: text });
    try {
      const data = await askQuestion(text);
      if (request === requestRef.current) setState({ status: "success", question: text, data });
    } catch (error) {
      if (request !== requestRef.current) return;
      const message =
        error instanceof ApiError ? error.message : "An unexpected error occurred.";
      setState({ status: "error", question: text, message });
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (canSubmit) void ask(question.trim());
  }

  function handleReset() {
    requestRef.current++;
    setQuestion("");
    setState({ status: "idle" });
    inputRef.current?.focus();
  }

  function handleExample(example: string) {
    setQuestion(example);
    void ask(example);
  }

  function handleRephrase() {
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  return (
    <div className="flex flex-col gap-10">
      {state.status === "idle" && (
        <section className="animate-enter">
          <h2 className="max-w-[24ch] text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl">
            Ask questions about the Huberman Lab podcast
          </h2>
          <p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-7 text-muted">
            AskHuber answers from the transcripts of neuroscientist Andrew Huberman&apos;s YouTube
            podcast. Each answer links to the exact moment in the episode, so you can hear it for
            yourself. Only episodes added to the library so far can be searched.
          </p>
        </section>
      )}

      <div>
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-xl border border-line bg-surface p-2 shadow-lg shadow-black/40 transition-colors focus-within:border-accent/60"
        >
          <label htmlFor="question" className="sr-only">
            Your question
          </label>
          <input
            ref={inputRef}
            id="question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") handleReset();
            }}
            placeholder="Ask about an episode"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[1.0625rem] placeholder:text-muted focus-visible:outline-none"
          />
          {(question || state.status !== "idle") && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md px-2.5 py-2 text-sm text-muted transition-colors hover:text-ink"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-canvas transition-opacity enabled:hover:opacity-85 disabled:bg-line disabled:text-muted"
          >
            {isLoading ? "Searching…" : "Ask"}
          </button>
        </form>
        <p className="mt-2 hidden text-right text-xs text-muted sm:block">
          Enter to ask · Esc to clear
        </p>
      </div>

      {state.status === "idle" ? (
        <section>
          <h2 className="text-sm font-medium text-muted">Example questions</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => handleExample(example)}
                  className="w-full py-3.5 text-left text-muted transition-colors hover:text-ink"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <article aria-busy={isLoading}>
          <h2 className="mb-6 max-w-[36ch] text-2xl font-semibold leading-snug tracking-tight text-balance wrap-break-word sm:text-3xl">
            {state.question}
          </h2>

          <div aria-live="polite">
            {state.status === "loading" && <LoadingState />}
            {state.status === "error" && (
              <div
                role="alert"
                className="flex animate-enter flex-wrap items-center justify-between gap-4 rounded-xl border border-danger/40 bg-surface px-5 py-4"
              >
                <p className="leading-7 text-danger">{state.message}</p>
                <button
                  type="button"
                  onClick={() => void ask(state.question)}
                  className="rounded-md border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-muted"
                >
                  Retry
                </button>
              </div>
            )}
            {state.status === "success" && (
              <Result data={state.data} onRephrase={handleRephrase} />
            )}
          </div>
        </article>
      )}
    </div>
  );
}
