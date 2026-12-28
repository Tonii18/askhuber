import { ChatView } from "@/components/chat-view";
import { IngestDialog } from "@/components/ingest-dialog";
import { Waveform } from "@/components/waveform";

// /ingest is a write operation: hidden in production unless explicitly enabled.
const SHOW_INGEST =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_ENABLE_INGEST === "true";

export default function Home() {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Waveform className="h-7 shrink-0 text-accent/60" />
            <div>
              <h1 className="text-lg font-semibold tracking-tight">AskHuber</h1>
              <p className="text-sm text-muted">
                Timestamped answers grounded in podcast transcripts
              </p>
            </div>
          </div>
          {SHOW_INGEST && <IngestDialog />}
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        <ChatView />
      </main>
    </>
  );
}
