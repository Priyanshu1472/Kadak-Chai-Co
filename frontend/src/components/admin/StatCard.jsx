const TONES = {
  neutral: 'bg-brew-900/5 text-brew-800',
  pending: 'bg-amber-100 text-amber-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function StatCard({ label, value, icon: IconComponent, tone = 'neutral', hint }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brew-900/5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-brew-900/60">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${TONES[tone]}`}>
          <IconComponent className="h-5 w-5" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-brew-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-brew-900/50">{hint}</p>}
    </div>
  );
}
