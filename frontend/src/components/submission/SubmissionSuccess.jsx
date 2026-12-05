import Button from '../ui/Button.jsx';
import { CheckIcon } from '../ui/Icons.jsx';

export default function SubmissionSuccess({ referenceId, name, onReset }) {
  return (
    <div className="animate-fade-up py-6 text-center" role="status">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
        <CheckIcon className="h-8 w-8" />
      </div>
      <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">Thank you, {name.split(' ')[0]}!</h2>
      <p className="mx-auto mt-3 max-w-md text-brew-900/70">
        Your chai break has been poured into our queue. Our team will review it soon, and approved
        stories are featured on the #MyChaiBreak wall.
      </p>
      <p className="mt-4 inline-block rounded-lg bg-cream-100 px-3 py-1.5 font-mono text-sm text-brew-800">
        Reference: {referenceId}
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={onReset}>Share another story</Button>
        <Button to="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </div>
  );
}
