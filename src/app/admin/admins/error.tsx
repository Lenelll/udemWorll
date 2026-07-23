"use client";

import { RouteError } from "@/components/route-error";

export default function AdministratorsError({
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
      title="The administrators could not be loaded"
    />
  );
}
