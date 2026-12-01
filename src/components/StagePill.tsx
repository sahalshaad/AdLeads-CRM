import type { Stage } from '@/types/database';

interface StagePillProps {
  stage: Stage | null | undefined;
}

// Displays a subtle pill with the stage's custom color dot.
export function StagePill({ stage }: StagePillProps) {
  if (!stage) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600 ring-1 ring-inset ring-stone-300">
        <span className="h-1.5 w-1.5 rounded-full bg-stone-400" aria-hidden="true" />
        Unassigned
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-800 ring-1 ring-inset ring-stone-200">
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: stage.color }}
        aria-hidden="true"
      />
      {stage.name}
    </span>
  );
}
