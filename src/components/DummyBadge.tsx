import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { SHOW_DUMMY_LABEL } from '../lib/config';

interface DummyBadgeProps {
  className?: string;
  label?: string;
}

export default function DummyBadge({
  className = '',
  label = 'Data contoh',
}: DummyBadgeProps) {
  if (!SHOW_DUMMY_LABEL) {
    return null;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-status-warning-border bg-status-warning-bg px-2.5 py-0.5 text-xs font-semibold text-status-warning-text ${className}`}
    >
      <FontAwesomeIcon
        icon={faCircleInfo}
        className="h-3 w-3 shrink-0"
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
