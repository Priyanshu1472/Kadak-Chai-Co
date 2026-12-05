import { SparkleIcon } from '../ui/Icons.jsx';

// Placeholder for the AI moderation result (Groq, later phase).
// Shows real values once the backend fills aiDecision / aiScore / aiReason.
export default function AiDecisionPanel({ aiDecision, aiScore, aiReason }) {
  const pending = aiDecision == null;

  const rows = [
    { label: 'Suggested decision', value: pending ? 'Not analysed yet' : aiDecision },
    { label: 'Quality score', value: aiScore == null ? '-- / 100' : `${aiScore} / 100` },
    { label: 'Reasoning', value: aiReason ?? 'The AI explanation will appear here.' },
  ];

  return (
    <section className="rounded-2xl bg-gradient-to-br from-brew-900 to-brew-950 p-6 text-cream-50 shadow-lg" aria-labelledby="ai-panel-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="ai-panel-title" className="flex items-center gap-2 font-sans text-base font-semibold">
          <SparkleIcon className="h-5 w-5 text-chai-300" />
          AI moderation
        </h2>
        <span className="rounded-full bg-chai-500/20 px-2.5 py-1 text-xs font-semibold text-chai-300">
          {pending ? 'Coming soon' : 'Analysed'}
        </span>
      </div>

      <dl className="mt-5 space-y-4">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs uppercase tracking-wider text-cream-100/50">{row.label}</dt>
            <dd className={`mt-1 text-sm ${pending ? 'italic text-cream-100/60' : 'text-cream-50'}`}>{row.value}</dd>
          </div>
        ))}
      </dl>

      {pending && (
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-chai-500/60" />
        </div>
      )}
      <p className="mt-5 text-xs text-cream-100/50">
        AI suggestions only assist moderators. The final decision is always made by a person.
      </p>
    </section>
  );
}
