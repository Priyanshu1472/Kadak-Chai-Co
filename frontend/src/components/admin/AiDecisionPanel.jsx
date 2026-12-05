import { SparkleIcon } from '../ui/Icons.jsx';
import { AI_CATEGORY_LABELS } from '../../utils/constants.js';

// Result of the AI moderation (Groq) for one submission.
export default function AiDecisionPanel({ aiStatus, aiDecision, aiReason, aiCategory, aiCaption, aiModel }) {
  const state = aiStatus === 'completed' ? 'done' : aiStatus === 'failed' ? 'failed' : 'pending';
  const badge = { done: 'Analysed', failed: 'Check failed', pending: 'Not analysed' }[state];

  const decision = {
    done: aiDecision === 'approve' ? 'Approved' : aiDecision === 'reject' ? 'Rejected' : aiDecision,
    failed: 'No decision: the AI check failed',
    pending: 'Not analysed yet',
  }[state];

  const rows = [
    { label: 'AI decision', value: decision },
    { label: 'Reason', value: aiReason ?? 'No explanation available.' },
    { label: 'Category', value: AI_CATEGORY_LABELS[aiCategory] ?? '–' },
    { label: 'Caption', value: aiCaption ? `“${aiCaption}”` : '–' },
  ];

  return (
    <section className="rounded-2xl bg-gradient-to-br from-brew-900 to-brew-950 p-6 text-cream-50 shadow-lg" aria-labelledby="ai-panel-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="ai-panel-title" className="flex items-center gap-2 font-sans text-base font-semibold">
          <SparkleIcon className="h-5 w-5 text-chai-300" />
          AI moderation
        </h2>
        <span className="rounded-full bg-chai-500/20 px-2.5 py-1 text-xs font-semibold text-chai-300">{badge}</span>
      </div>

      <dl className="mt-5 space-y-4">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs uppercase tracking-wider text-cream-100/50">{row.label}</dt>
            <dd className={`mt-1 text-sm ${state === 'done' ? 'text-cream-50' : 'italic text-cream-100/60'}`}>{row.value}</dd>
          </div>
        ))}
      </dl>

      {state === 'pending' && (
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-chai-500/60" />
        </div>
      )}
      <p className="mt-5 text-xs text-cream-100/50">
        {aiModel ? `Model: ${aiModel}. ` : ''}AI decisions are applied automatically. Stories the AI could not check need a
        decision from an admin.
      </p>
    </section>
  );
}
