import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import StatCard from '../components/admin/StatCard.jsx';
import SubmissionFilters from '../components/admin/SubmissionFilters.jsx';
import SubmissionsTable from '../components/admin/SubmissionsTable.jsx';
import { useAdminSession } from '../components/admin/useAdminSession.js';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { CheckCircleIcon, ClockIcon, InboxIcon, XCircleIcon } from '../components/ui/Icons.jsx';
import { getStats, getSubmissions } from '../services/adminService.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';

const EMPTY_STATS = { total: 0, approved: 0, rejected: 0, pending_review: 0, pending: 0 };

export default function AdminDashboardPage() {
  const { handleError } = useAdminSession();
  const [stats, setStats] = useState(null);
  const [result, setResult] = useState({ submissions: [], total: 0, page: 1, pageSize: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters live in the URL (?status=pending_review&q=pune&page=2) so they survive "Back" from a detail page.
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? 'all';
  const search = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  // The search box keeps its own text, and only the debounced value goes into the URL.
  // (Binding the box directly to the URL lost keystrokes when typing fast, because
  // URL updates are applied asynchronously.)
  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearchInput = useDebouncedValue(searchInput, 300);
  const lastUrlSearch = useRef(search);

  function updateParam(key, value, defaultValue) {
    const next = new URLSearchParams(searchParams);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page'); // new filter -> back to page 1
    setSearchParams(next, { replace: true });
  }

  // Typing stopped: put the search into the URL (and go back to page 1).
  useEffect(() => {
    if (debouncedSearchInput === lastUrlSearch.current) return;
    lastUrlSearch.current = debouncedSearchInput;
    updateParam('q', debouncedSearchInput, '');
    // updateParam is left out on purpose: only a new debounced value should update the URL.
  }, [debouncedSearchInput]);

  // The URL changed from outside (e.g. Back from a detail page): show that search in the box.
  useEffect(() => {
    if (search === lastUrlSearch.current) return;
    lastUrlSearch.current = search;
    setSearchInput(search);
  }, [search]);

  // Statistics (counts for the cards and filter tabs).
  useEffect(() => {
    let ignore = false;
    getStats()
      .then((data) => !ignore && setStats(data))
      .catch((err) => !ignore && setError(handleError(err)));
    return () => {
      ignore = true;
    };
    // handleError is left out on purpose: it is recreated on every render.
  }, []);

  // Submissions, filtered and paginated on the server.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getSubmissions({ status, search, page })
      .then((data) => {
        if (ignore) return;
        setResult(data);
        setError('');
      })
      .catch((err) => !ignore && setError(handleError(err)))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [status, search, page]);

  const counts = stats ?? EMPTY_STATS;
  const cards = [
    { label: 'Total submissions', value: counts.total, icon: InboxIcon, tone: 'neutral' },
    { label: 'Pending review', value: counts.pending_review, icon: ClockIcon, tone: 'pending' },
    { label: 'Approved', value: counts.approved, icon: CheckCircleIcon, tone: 'approved' },
    { label: 'Rejected', value: counts.rejected, icon: XCircleIcon, tone: 'rejected' },
  ];

  const firstShown = result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const lastShown = Math.min(result.page * result.pageSize, result.total);
  const hasPrevious = result.page > 1;
  const hasNext = lastShown < result.total;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-brew-900/60">Review and moderate #MyChaiBreak story submissions.</p>
      </div>

      {error && <Alert variant="error" title="Could not load submissions">{error}</Alert>}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} value={stats ? card.value : '–'} />
        ))}
      </div>

      <section className="rounded-2xl bg-white shadow-sm ring-1 ring-brew-900/5" aria-labelledby="submissions-title">
        <div className="space-y-4 border-b border-brew-900/10 p-4 sm:p-5">
          <h2 id="submissions-title" className="text-lg font-semibold">Submissions</h2>
          <SubmissionFilters
            search={searchInput}
            onSearchChange={setSearchInput}
            status={status}
            onStatusChange={(value) => updateParam('status', value, 'all')}
            counts={counts}
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-brew-900/60">
            <Spinner /> Loading submissions…
          </div>
        ) : (
          <SubmissionsTable submissions={result.submissions} />
        )}

        {!loading && result.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-brew-900/10 px-4 py-3 text-sm text-brew-900/60 sm:flex-row sm:px-5">
            <p>
              Showing {firstShown}–{lastShown} of {result.total}
            </p>
            {(hasPrevious || hasNext) && (
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={!hasPrevious} onClick={() => updateParam('page', String(page - 1), '1')}>
                  Previous
                </Button>
                <Button variant="secondary" size="sm" disabled={!hasNext} onClick={() => updateParam('page', String(page + 1), '1')}>
                  Next
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
