// Form building blocks: a labelled wrapper plus Input / TextArea / Checkbox.
// Errors are linked to inputs with aria-describedby for screen readers.

const baseInput =
  'w-full rounded-xl border bg-white px-4 py-3 text-brew-900 placeholder:text-brew-900/40 ' +
  'transition focus:outline-none focus:ring-4';

function inputState(error) {
  return error
    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
    : 'border-brew-900/15 focus:border-chai-500 focus:ring-chai-500/15';
}

export function Field({ id, label, error, hint, required, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold text-brew-800">
        {label}
        {required && <span className="ml-0.5 text-chai-600">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-rose-600" role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-sm text-brew-900/55">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function describedBy(id, error, hint) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

export function Input({ id, label, error, hint, required, className = '', ...props }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required}>
      <input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={`${baseInput} ${inputState(error)} ${className}`}
        {...props}
      />
    </Field>
  );
}

export function TextArea({ id, label, error, hint, required, footer, className = '', ...props }) {
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required}>
      <textarea
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        className={`${baseInput} ${inputState(error)} min-h-36 resize-y ${className}`}
        {...props}
      />
      {footer}
    </Field>
  );
}

export function Checkbox({ id, label, error, ...props }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-brew-800">
        <input
          id={id}
          name={id}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-chai-500"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="text-sm text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
