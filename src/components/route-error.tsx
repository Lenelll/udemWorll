"use client";

import Link from "next/link";
import { useEffect } from "react";

type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
  title?: string;
};

export function RouteError({
  error,
  reset,
  title = "This page could not be loaded",
}: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center bg-zinc-50 px-4 py-12 text-zinc-950 sm:px-6">
      <div className="mx-auto w-full max-w-lg border-l-4 border-red-500 pl-5 sm:pl-7">
        <p className="text-sm font-semibold text-red-700">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-normal">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600">
          Try the request again. Your account and saved course progress are not
          affected.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            Try again
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:border-zinc-500"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
