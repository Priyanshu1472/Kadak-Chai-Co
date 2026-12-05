import { capitalize } from '../../utils/format.js';
import { STATUS_LABELS } from '../../utils/constants.js';

const STYLES = {
  pending: 'bg-amber-100 text-amber-800 ring-amber-600/20',
  approved: 'bg-emerald-100 text-emerald-800 ring-emerald-600/20',
  rejected: 'bg-rose-100 text-rose-800 ring-rose-600/20',
  pending_review: 'bg-orange-100 text-orange-800 ring-orange-600/20',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STYLES[status] ?? 'bg-stone-100 text-stone-700 ring-stone-500/20'}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {STATUS_LABELS[status] ?? capitalize(status)}
    </span>
  );
}
