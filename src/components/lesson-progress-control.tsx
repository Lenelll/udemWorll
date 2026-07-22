"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  MuxLessonPlayer,
  type MuxLessonPlayerTokens,
} from "@/components/mux-lesson-player";
import { updateLessonProgress } from "@/server/actions/progress";

type LessonProgressControlProps = {
  lessonId: string;
  title: string;
  userId: string;
  playbackId: string | null;
  tokens: MuxLessonPlayerTokens | null;
  initialCompleted: boolean;
};

type ToastState = {
  id: number;
  message: string;
  tone: "success" | "error";
};

export function LessonProgressControl({
  lessonId,
  title,
  userId,
  playbackId,
  tokens,
  initialCompleted,
}: LessonProgressControlProps) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timeout = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function persistProgress(nextCompleted: boolean, automatic = false) {
    if (isPending || nextCompleted === completed) {
      return;
    }

    const previousCompleted = completed;
    setCompleted(nextCompleted);

    startTransition(async () => {
      try {
        const progress = await updateLessonProgress({
          lessonId,
          completed: nextCompleted,
        });

        setCompleted(progress.completed);
        setToast({
          id: Date.now(),
          tone: "success",
          message: automatic
            ? "Lesson completed. Progress saved."
            : progress.completed
              ? "Lesson marked complete."
              : "Lesson marked incomplete.",
        });
        router.refresh();
      } catch {
        setCompleted(previousCompleted);
        setToast({
          id: Date.now(),
          tone: "error",
          message: "Progress could not be saved. Try again.",
        });
      }
    });
  }

  return (
    <>
      {playbackId && tokens ? (
        <MuxLessonPlayer
          playbackId={playbackId}
          title={title}
          tokens={tokens}
          userId={userId}
          onEnded={() => persistProgress(true, true)}
        />
      ) : (
        <section className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-10 text-sm text-zinc-600">
          No video has been attached to this lesson yet.
        </section>
      )}

      <div className="flex min-h-14 flex-col gap-3 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-zinc-800">
          <input
            type="checkbox"
            checked={completed}
            disabled={isPending}
            onChange={(event) => persistProgress(event.target.checked)}
            className="size-5 accent-emerald-700 disabled:cursor-wait"
          />
          Mark lesson complete
        </label>
        <p className="text-sm font-medium text-zinc-500" aria-live="polite">
          {isPending ? "Saving..." : completed ? "Completed" : "In progress"}
        </p>
      </div>

      {toast ? (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className={`fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md items-center justify-between gap-4 rounded-md border px-4 py-3 text-sm font-medium shadow-lg sm:inset-x-auto sm:right-6 sm:mx-0 ${
            toast.tone === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-white text-emerald-900"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="shrink-0 text-xs font-semibold underline underline-offset-4"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </>
  );
}
