import { AlertIcon, CheckCircleIcon } from './Icons.jsx';

const STYLES = {
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
  error: 'bg-rose-50 text-rose-800 ring-rose-600/20',
  info: 'bg-cream-100 text-brew-800 ring-chai-500/25',
};

export default function Alert({ variant = 'info', title, children }) {
  const IconComponent = variant === 'success' ? CheckCircleIcon : AlertIcon;
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl p-4 ring-1 ${STYLES[variant]}`}>
      <IconComponent className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
      </div>
    </div>
  );
}
