"use client";

import { RouteError } from "@/components/route-error";

export default function LessonError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteError
      error={error}
      reset={reset}
      title="The lesson could not be loaded"
    />
  );
}
