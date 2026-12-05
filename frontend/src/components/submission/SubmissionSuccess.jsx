import { useEffect, useRef } from 'react';
import Button from '../ui/Button.jsx';
import { CheckIcon, ClockIcon, XCircleIcon } from '../ui/Icons.jsx';
import { CAMPAIGN_TAG } from '../../utils/constants.js';

// What to tell the participant, based on the status the API returned.
// Unknown or missing statuses fall back to "received": we never claim approval.
const CONTENT = {
  approved: {
    icon: CheckIcon,
    iconClass: 'bg-emerald-100 text-emerald-600',
    title: (first) => `Your story is live, ${first}!`,
    text: `Your chai break has been approved and is now on the ${CAMPAIGN_TAG} wall for everyone to enjoy.`,
  },
  rejected: {
    icon: XCircleIcon,
    iconClass: 'bg-rose-100 text-rose-600',
    title: (first) => `Thank you for sharing, ${first}`,
    text: `Unfortunately, we couldn't approve this story because it doesn't meet our campaign guidelines, so it won't appear on the wall. You're welcome to share a different chai moment.`,
  },
  pending_review: {
    icon: ClockIcon,
    iconClass: 'bg-amber-100 text-amber-600',
    title: (first) => `Thank you, ${first}!`,
    text: `We've received your story. It's waiting for a quick manual review by our team, and once approved it will appear on the ${CAMPAIGN_TAG} wall.`,
  },
  unknown: {
    icon: ClockIcon,
    iconClass: 'bg-amber-100 text-amber-600',
    title: (first) => `Thank you, ${first}!`,
    text: `We've received your story, but we couldn't confirm its review status just now. There's no need to submit it again: if it's approved, it will appear on the ${CAMPAIGN_TAG} wall.`,
  },
};
CONTENT.pending = CONTENT.pending_review;

export default function SubmissionSuccess({ referenceId, status, name, onReset }) {
  const content = CONTENT[status] ?? CONTENT.unknown;
  const showStoryLink = status === 'approved' && referenceId;
  const IconComponent = content.icon;
  const containerRef = useRef(null);

  // The form is taller than this message: bring the result into view after submitting.
  useEffect(() => {
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  return (
    <div ref={containerRef} className="animate-fade-up py-6 text-center" role="status">
      <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${content.iconClass}`}>
        <IconComponent className="h-8 w-8" />
      </div>
      <h2 className="mt-6 text-2xl font-semibold sm:text-3xl">{content.title(name.split(' ')[0])}</h2>
      <p className="mx-auto mt-3 max-w-md text-brew-900/70">{content.text}</p>
      {referenceId && (
        <p className="mt-4 inline-block rounded-lg bg-cream-100 px-3 py-1.5 font-mono text-sm text-brew-800">
          Reference: {referenceId}
        </p>
      )}
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {showStoryLink && <Button to={`/stories/${referenceId}`}>View your story</Button>}
        <Button onClick={onReset} variant={showStoryLink ? 'secondary' : 'primary'}>
          Share another story
        </Button>
        <Button to="/" variant="secondary">
          Back to home
        </Button>
      </div>
    </div>
  );
}
