// Shows "used / max" and changes colour as the limit gets close.
export default function CharacterCounter({ count, max }) {
  const remaining = max - count;
  let color = 'text-brew-900/50';
  if (remaining <= 0) color = 'text-rose-600 font-semibold';
  else if (remaining <= 30) color = 'text-chai-600 font-semibold';

  const percent = Math.min((count / max) * 100, 100);

  return (
    <div className="flex items-center justify-end gap-3">
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-cream-200" aria-hidden="true">
        <div
          className={`h-full rounded-full transition-all duration-300 ${remaining <= 30 ? 'bg-chai-500' : 'bg-chai-300'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className={`text-sm tabular-nums ${color}`} aria-live="polite" data-testid="char-counter">
        {count}/{max}
      </p>
    </div>
  );
}
