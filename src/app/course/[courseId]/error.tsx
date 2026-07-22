"use client";

import { RouteError } from "@/components/route-error";

export default function CourseError({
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
      title="The course could not be loaded"
    />
  );
}
