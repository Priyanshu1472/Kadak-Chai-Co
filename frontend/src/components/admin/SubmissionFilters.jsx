import { SearchIcon } from '../ui/Icons.jsx';
import { STATUS_OPTIONS } from '../../utils/constants.js';

export default function SubmissionFilters({ search, onSearchChange, status, onStatusChange, counts }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex gap-1 overflow-x-auto rounded-xl bg-cream-100 p-1 [scrollbar-width:none]" role="tablist" aria-label="Filter by status">
        {STATUS_OPTIONS.map((option) => {
          const active = status === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onStatusChange(option.value)}
              className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                active ? 'bg-white text-brew-900 shadow-sm' : 'text-brew-900/60 hover:text-brew-900'
              }`}
            >
              {option.label}
              <span className={`rounded-full px-1.5 text-xs ${active ? 'bg-chai-500 text-white' : 'bg-brew-900/10'}`}>
                {counts[option.value === 'all' ? 'total' : option.value]}
              </span>
            </button>
          );
        })}
      </div>

      <label className="relative block lg:w-80">
        <span className="sr-only">Search submissions</span>
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brew-900/40" />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search name, city, story or reference"
          className="w-full rounded-xl border border-brew-900/15 bg-white py-2.5 pl-10 pr-4 text-sm placeholder:text-brew-900/40 focus:border-chai-500 focus:outline-none focus:ring-4 focus:ring-chai-500/15"
        />
      </label>
    </div>
  );
}
