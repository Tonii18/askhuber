interface NoEvidenceProps {
  detail: string;
  onRephrase: () => void;
}

export function NoEvidence({ detail, onRephrase }: NoEvidenceProps) {
  return (
    <div className="animate-enter rounded-xl border border-line bg-surface p-5 sm:p-7">
      <h3 className="text-lg font-semibold">Not enough evidence in the corpus</h3>
      {detail && <p className="mt-2 max-w-[65ch] leading-7 text-muted">{detail}</p>}
      <p className="mt-4 text-sm leading-6 text-muted">
        Try one topic per question, use terms likely to be said in the episode, or name the guest.
      </p>
      <button
        type="button"
        onClick={onRephrase}
        className="mt-5 rounded-md border border-line px-4 py-2 text-sm font-medium transition-colors hover:border-muted"
      >
        Rephrase question
      </button>
    </div>
  );
}
