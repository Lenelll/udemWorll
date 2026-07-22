type CourseProgressProps = {
  completed: number;
  total: number;
  compact?: boolean;
};

export function getProgressPercentage(completed: number, total: number) {
  if (total <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((completed / total) * 100));
}

export function CourseProgress({
  completed,
  total,
  compact = false,
}: CourseProgressProps) {
  const percentage = getProgressPercentage(completed, total);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-xs font-medium">
        <span className="text-zinc-600">
          {total === 0 ? "No lessons yet" : `${completed} of ${total} complete`}
        </span>
        {total > 0 ? (
          <span className="shrink-0 text-zinc-900">{percentage}%</span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label="Course completion"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className={`${compact ? "h-1.5" : "h-2"} overflow-hidden rounded-full bg-zinc-200`}
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-[width] duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
