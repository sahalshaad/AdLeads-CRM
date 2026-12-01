import { LEAD_SOURCES, type LeadSource } from '@/types/database';

interface SourceBadgeProps {
  source: LeadSource | string;
}

// Displays a colored pill badge for each ad platform or manual source.
export function SourceBadge({ source }: SourceBadgeProps) {
  const match =
    LEAD_SOURCES.find((item) => item.value === source) ??
    LEAD_SOURCES[LEAD_SOURCES.length - 1];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${match.badgeClass}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${match.dotClass}`}
        aria-hidden="true"
      />
      {match.label}
    </span>
  );
}
