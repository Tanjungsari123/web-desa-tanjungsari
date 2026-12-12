import { SHOW_DUMMY_LABEL } from '../lib/config';

interface DummyBadgeProps {
  className?: string;
}

export default function DummyBadge({ className = '' }: DummyBadgeProps) {
  if (!SHOW_DUMMY_LABEL) {
    return null;
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent-dark ${className}`}
    >
      Data contoh
    </span>
  );
}
