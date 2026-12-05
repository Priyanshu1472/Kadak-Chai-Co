import { useState } from 'react';
import Button from '../ui/Button.jsx';
import Alert from '../ui/Alert.jsx';
import { Checkbox, Input, TextArea } from '../ui/FormField.jsx';
import CharacterCounter from './CharacterCounter.jsx';
import SubmissionSuccess from './SubmissionSuccess.jsx';
import { storySchema, validate } from '../../utils/validation.js';
import { STORY_MAX_LENGTH } from '../../utils/constants.js';
import { submitStory } from '../../services/storyService.js';

const INITIAL_VALUES = { fullName: '', city: '', contact: '', story: '', consent: false };

export default function StoryForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [serverError, setServerError] = useState('');
  const [result, setResult] = useState(null);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValues = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(nextValues);

    // Once a field shows an error, re-check it as the user types so the error clears.
    if (errors[name]) {
      const check = validate(storySchema, nextValues);
      setErrors((prev) => ({ ...prev, [name]: check.success ? undefined : check.errors[name] }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');

    const check = validate(storySchema, values);
    if (!check.success) {
      setErrors(check.errors);
      // Move focus to the first invalid field.
      const firstField = Object.keys(INITIAL_VALUES).find((field) => check.errors[field]);
      document.getElementById(firstField)?.focus();
      return;
    }

    setErrors({});
    setStatus('submitting');
    try {
      const response = await submitStory(check.data);
      setResult({ referenceId: response.id, status: response.status, name: check.data.fullName });
      setStatus('success');
    } catch (error) {
      setServerError(error.message || 'Something went wrong. Please try again.');
      setStatus('error');
    }
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setErrors({});
    setResult(null);
    setStatus('idle');
  }

  if (status === 'success' && result) {
    return (
      <SubmissionSuccess referenceId={result.referenceId} status={result.status} name={result.name} onReset={handleReset} />
    );
  }

  const isSubmitting = status === 'submitting';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {status === 'error' && (
        <Alert variant="error" title="We couldn't submit your story">
          {serverError} Your answers are still here, so you can try again.
        </Alert>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          id="fullName"
          label="Full name"
          required
          autoComplete="name"
          placeholder="e.g. Ananya Rao"
          value={values.fullName}
          onChange={handleChange}
          error={errors.fullName}
          disabled={isSubmitting}
        />
        <Input
          id="city"
          label="City"
          required
          autoComplete="address-level2"
          placeholder="e.g. Pune"
          value={values.city}
          onChange={handleChange}
          error={errors.city}
          disabled={isSubmitting}
        />
      </div>

      <Input
        id="contact"
        label="Email or phone"
        required
        autoComplete="email"
        placeholder="you@example.com or 98765 43210"
        hint="We'll only use this to contact you if your story is featured."
        value={values.contact}
        onChange={handleChange}
        error={errors.contact}
        disabled={isSubmitting}
      />

      <TextArea
        id="story"
        label="Your chai-break story"
        required
        placeholder="Where were you, who were you with, and why did that cup of chai matter?"
        maxLength={STORY_MAX_LENGTH}
        value={values.story}
        onChange={handleChange}
        error={errors.story}
        disabled={isSubmitting}
        footer={<CharacterCounter count={values.story.length} max={STORY_MAX_LENGTH} />}
      />

      <Checkbox
        id="consent"
        checked={values.consent}
        onChange={handleChange}
        error={errors.consent}
        disabled={isSubmitting}
        label="I agree that Kadak Chai Co. may review my story and feature it in the #MyChaiBreak campaign, and I confirm it is my own original story."
      />

      <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
        {isSubmitting ? 'Submitting your story…' : 'Submit my story'}
      </Button>
    </form>
  );
}
