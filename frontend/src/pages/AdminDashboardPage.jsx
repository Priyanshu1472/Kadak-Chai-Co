import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import StatCard from '../components/admin/StatCard.jsx';
import SubmissionFilters from '../components/admin/SubmissionFilters.jsx';
import SubmissionsTable from '../components/admin/SubmissionsTable.jsx';
import Alert from '../components/ui/Alert.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { CheckCircleIcon, ClockIcon, InboxIcon, XCircleIcon } from '../components/ui/Icons.jsx';
import { filterSubmissions, getStats, getSubmissions } from '../services/adminService.js';

export default function AdminDashboardPage() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters live in the URL (?status=pending&q=pune) so they survive "Back" from a detail page.
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? 'all';
  const search = searchParams.get('q') ?? '';

  function updateParam(key, value, defaultValue) {
    const next = new URLSearchParams(searchParams);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: true });
  }

  useEffect(() => {
    let ignore = false;
    getSubmissions()
      .then((data) => !ignore && setSubmissions(data))
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, []);

  const stats = useMemo(() => getStats(submissions), [submissions]);
  const visible = useMemo(() => filterSubmissions(submissions, { status, search }), [submissions, status, search]);

  const cards = [
    { label: 'Total submissions', value: stats.total, icon: InboxIcon, tone: 'neutral' },
    { label: 'Pending review', value: stats.pending, icon: ClockIcon, tone: 'pending' },
    { label: 'Approved', value: stats.approved, icon: CheckCircleIcon, tone: 'approved' },
    { label: 'Rejected', value: stats.rejected, icon: XCircleIcon, tone: 'rejected' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-brew-900/60">Review and moderate #MyChaiBreak story submissions.</p>
      </div>

      {error && <Alert variant="error" title="Could not load submissions">{error}</Alert>}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} value={loading ? '–' : card.value} />
        ))}
      </div>

      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-brew-900/5" aria-labelledby="submissions-title">
        <div className="space-y-4 border-b border-brew-900/10 p-4 sm:p-5">
          <h2 id="submissions-title" className="text-lg font-semibold">Submissions</h2>
          <SubmissionFilters
            search={search}
            onSearchChange={(value) => updateParam('q', value, '')}
            status={status}
            onStatusChange={(value) => updateParam('status', value, 'all')}
            counts={stats}
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-brew-900/60">
            <Spinner /> Loading submissions…
          </div>
        ) : (
          <SubmissionsTable submissions={visible} />
        )}
      </section>

      <p className="text-center text-xs text-brew-900/40">Showing mock data. The API connection comes in the backend phase.</p>
    </div>
  );
}
