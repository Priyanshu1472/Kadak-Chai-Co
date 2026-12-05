import Button from '../ui/Button.jsx';
import { CheckIcon, CloseIcon } from '../ui/Icons.jsx';
import { REVIEWABLE_STATUSES, STATUS_LABELS, SUBMISSION_STATUS } from '../../utils/constants.js';

// Approve / reject buttons for stories awaiting review. `pendingAction` shows a spinner on the clicked button.
// Stories already approved or rejected (by the AI or an admin) cannot be changed here.
export default function StatusActions({ status, pendingAction, onChange }) {
  if (!REVIEWABLE_STATUSES.includes(status)) {
    return (
      <p className="rounded-xl bg-cream-100 px-4 py-3 text-sm text-brew-900/70">
        This story is already <strong>{(STATUS_LABELS[status] ?? status).toLowerCase()}</strong>. Only stories awaiting
        review can be approved or rejected here.
      </p>
    );
  }

  const busy = Boolean(pendingAction);
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button
        variant="success"
        fullWidth
        loading={pendingAction === SUBMISSION_STATUS.APPROVED}
        disabled={busy}
        onClick={() => onChange(SUBMISSION_STATUS.APPROVED)}
      >
        {pendingAction !== SUBMISSION_STATUS.APPROVED && <CheckIcon className="h-4 w-4" />}
        Approve
      </Button>
      <Button
        variant="danger"
        fullWidth
        loading={pendingAction === SUBMISSION_STATUS.REJECTED}
        disabled={busy}
        onClick={() => onChange(SUBMISSION_STATUS.REJECTED)}
      >
        {pendingAction !== SUBMISSION_STATUS.REJECTED && <CloseIcon className="h-4 w-4" />}
        Reject
      </Button>
    </div>
  );
}
