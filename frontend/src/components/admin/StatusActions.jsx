import Button from '../ui/Button.jsx';
import { CheckIcon, CloseIcon } from '../ui/Icons.jsx';
import { SUBMISSION_STATUS } from '../../utils/constants.js';

// Approve / reject buttons. `pendingAction` shows a spinner on the clicked button.
export default function StatusActions({ status, pendingAction, onChange }) {
  const busy = Boolean(pendingAction);
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button
        variant="success"
        fullWidth
        loading={pendingAction === SUBMISSION_STATUS.APPROVED}
        disabled={busy || status === SUBMISSION_STATUS.APPROVED}
        onClick={() => onChange(SUBMISSION_STATUS.APPROVED)}
      >
        {pendingAction !== SUBMISSION_STATUS.APPROVED && <CheckIcon className="h-4 w-4" />}
        {status === SUBMISSION_STATUS.APPROVED ? 'Approved' : 'Approve'}
      </Button>
      <Button
        variant="danger"
        fullWidth
        loading={pendingAction === SUBMISSION_STATUS.REJECTED}
        disabled={busy || status === SUBMISSION_STATUS.REJECTED}
        onClick={() => onChange(SUBMISSION_STATUS.REJECTED)}
      >
        {pendingAction !== SUBMISSION_STATUS.REJECTED && <CloseIcon className="h-4 w-4" />}
        {status === SUBMISSION_STATUS.REJECTED ? 'Rejected' : 'Reject'}
      </Button>
    </div>
  );
}
