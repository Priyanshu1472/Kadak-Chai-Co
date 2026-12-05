import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AiDecisionPanel from '../components/admin/AiDecisionPanel.jsx';
import StatusActions from '../components/admin/StatusActions.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import Alert from '../components/ui/Alert.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { ArrowLeftIcon } from '../components/ui/Icons.jsx';
import { getSubmissionById, updateSubmissionStatus } from '../services/adminService.js';
import { formatDate } from '../utils/format.js';
import { STORY_MAX_LENGTH } from '../utils/constants.js';

export default function SubmissionDetailPage() {
  const { id } = useParams();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getSubmissionById(id)
      .then((data) => !ignore && setSubmission(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleStatusChange(nextStatus) {
    setPendingAction(nextStatus);
    setNotice(null);
    try {
      const updated = await updateSubmissionStatus(id, nextStatus);
      setSubmission(updated);
      setNotice({ variant: 'success', text: `Submission ${nextStatus}.` });
    } catch (err) {
      setNotice({ variant: 'error', text: err.message });
    } finally {
      setPendingAction(null);
    }
  }

  const backLink = (
    <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-brew-900/60 hover:text-chai-600">
      <ArrowLeftIcon className="h-4 w-4" /> Back to submissions
    </Link>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-24 text-brew-900/60">
        <Spinner /> Loading submission…
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="space-y-6">
        {backLink}
        <Alert variant="error" title="Submission not available">{error}</Alert>
      </div>
    );
  }

  const details = [
    { label: 'City', value: submission.city },
    { label: 'Contact', value: submission.contact },
    { label: 'Submitted', value: formatDate(submission.submittedAt) },
    { label: 'Reference', value: submission.id },
  ];

  return (
    <div className="space-y-6">
      {backLink}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{submission.fullName}</h1>
          <p className="mt-1 text-brew-900/60">Story submission · {submission.id}</p>
        </div>
        <StatusBadge status={submission.status} />
      </div>

      {notice && <Alert variant={notice.variant} title={notice.text} />}

      {/* 3 columns only from xl: at lg the side column was too narrow for the approve/reject buttons. */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brew-900/5" aria-labelledby="story-title">
            <div className="flex items-center justify-between">
              <h2 id="story-title" className="font-sans text-sm font-semibold uppercase tracking-wider text-brew-900/50">Story</h2>
              <span className="text-xs text-brew-900/50">{submission.story.length}/{STORY_MAX_LENGTH} characters</span>
            </div>
            <blockquote className="mt-4 border-l-4 border-chai-400 pl-4 font-display text-xl leading-relaxed text-brew-900">
              {submission.story}
            </blockquote>
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brew-900/5" aria-labelledby="participant-title">
            <h2 id="participant-title" className="font-sans text-sm font-semibold uppercase tracking-wider text-brew-900/50">Participant</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {details.map((row) => (
                <div key={row.label}>
                  <dt className="text-xs text-brew-900/50">{row.label}</dt>
                  <dd className="mt-0.5 break-words font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="min-w-0 space-y-6">
          <AiDecisionPanel
            aiDecision={submission.aiDecision}
            aiScore={submission.aiScore}
            aiReason={submission.aiReason}
          />
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brew-900/5" aria-labelledby="decision-title">
            <h2 id="decision-title" className="font-sans text-sm font-semibold uppercase tracking-wider text-brew-900/50">Moderator decision</h2>
            <p className="mt-2 text-sm text-brew-900/60">Approved stories become eligible for the public wall.</p>
            <div className="mt-4">
              <StatusActions status={submission.status} pendingAction={pendingAction} onChange={handleStatusChange} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
