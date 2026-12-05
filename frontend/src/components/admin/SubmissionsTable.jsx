import { Link } from 'react-router-dom';
import StatusBadge from '../ui/StatusBadge.jsx';
import { ArrowRightIcon, InboxIcon } from '../ui/Icons.jsx';
import { formatDate } from '../../utils/format.js';

function EmptyState() {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-cream-100 text-chai-600">
        <InboxIcon className="h-6 w-6" />
      </span>
      <p className="mt-4 font-semibold">No submissions found</p>
      <p className="mt-1 text-sm text-brew-900/60">Try a different search term or status filter.</p>
    </div>
  );
}

// Table on medium screens and up; stacked cards on small screens.
export default function SubmissionsTable({ submissions }) {
  if (submissions.length === 0) return <EmptyState />;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-brew-900/10 text-xs uppercase tracking-wider text-brew-900/50">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">Participant</th>
              <th scope="col" className="px-5 py-3 font-semibold">Story</th>
              <th scope="col" className="px-5 py-3 font-semibold">Submitted</th>
              <th scope="col" className="px-5 py-3 font-semibold">Status</th>
              <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brew-900/5">
            {submissions.map((item) => (
              <tr key={item.id} className="transition hover:bg-cream-50">
                <td className="whitespace-nowrap px-5 py-4">
                  <p className="font-semibold text-brew-900">{item.fullName}</p>
                  <p className="text-xs text-brew-900/55">{item.city} · {item.id}</p>
                </td>
                <td className="max-w-md px-5 py-4">
                  <p className="line-clamp-2 text-brew-900/75">{item.story}</p>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-brew-900/60">{formatDate(item.submittedAt)}</td>
                <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                <td className="px-5 py-4 text-right">
                  <Link
                    to={`/admin/submissions/${item.id}`}
                    className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-chai-600 hover:text-chai-700"
                  >
                    Review <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-brew-900/5 md:hidden">
        {submissions.map((item) => (
          <li key={item.id}>
            <Link to={`/admin/submissions/${item.id}`} className="block px-4 py-4 transition hover:bg-cream-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.fullName}</p>
                  <p className="text-xs text-brew-900/55">{item.city} · {formatDate(item.submittedAt)}</p>
                </div>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-2 line-clamp-2 text-sm text-brew-900/70">{item.story}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
