import Button from '../components/ui/Button.jsx';
import { CupIcon } from '../components/ui/Icons.jsx';

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-chai-500/10 text-chai-600">
        <CupIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-6 text-4xl font-semibold">This cup is empty</h1>
      <p className="mt-3 text-brew-900/60">The page you are looking for doesn&apos;t exist.</p>
      <Button to="/" className="mt-8">Back to home</Button>
    </section>
  );
}
