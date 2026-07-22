import { Role } from "@prisma/client";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { CourseProgress } from "@/components/course-progress";
import { LessonProgressControl } from "@/components/lesson-progress-control";
import { MuxLessonPlayer } from "@/components/mux-lesson-player";
import { requireUser } from "@/lib/auth";
import { createMuxPlaybackTokens } from "@/lib/mux";
import {
  getCourseStructure,
  getLessonForPlayback,
} from "@/server/db/courses";
import { hasPurchased } from "@/server/db/purchases";
import { listCompletedLessonIds } from "@/server/db/progress";

export const dynamic = "force-dynamic";

type LessonPageProps = {
  params: Promise<{ lessonId: string }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params;
  const user = await requireUser(`/lesson/${lessonId}`);
  const lesson = await getLessonForPlayback(lessonId);

  if (!lesson) {
    notFound();
  }

  const course = lesson.section.course;

  if (!course.published && user.role !== Role.ADMIN) {
    notFound();
  }

  const hasCourseAccess =
    user.role === Role.ADMIN ||
    course.price.lte(0) ||
    (await hasPurchased(user.id, course.id));

  if (!hasCourseAccess) {
    redirect(`/course/${course.id}?access=required`);
  }

  const [tokens, courseStructure, completedLessonIds] = await Promise.all([
    lesson.muxPlaybackId
      ? createMuxPlaybackTokens(lesson.muxPlaybackId)
      : Promise.resolve(null),
    getCourseStructure(course.id),
    user.role === Role.STUDENT
      ? listCompletedLessonIds(user.id, course.id)
      : Promise.resolve([]),
  ]);

  if (!courseStructure) {
    notFound();
  }

  const completedLessonIdSet = new Set(completedLessonIds);
  const courseLessons = courseStructure.sections.flatMap(
    (section) => section.lessons,
  );
  const playableLessons = courseLessons.filter((item) => item.muxPlaybackId);
  const currentLessonIndex = playableLessons.findIndex(
    (item) => item.id === lesson.id,
  );
  const previousLesson =
    currentLessonIndex > 0 ? playableLessons[currentLessonIndex - 1] : null;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < playableLessons.length - 1
      ? playableLessons[currentLessonIndex + 1]
      : null;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-6 text-zinc-950 sm:px-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Link
              href={`/course/${course.id}`}
              className="text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
            >
              Back to course
            </Link>
            <p className="mt-4 text-sm font-medium text-zinc-500">
              {course.title} / {lesson.section.title}
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-normal">
              {lesson.title}
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="w-fit text-sm font-semibold text-zinc-600 transition hover:text-zinc-950"
          >
            Dashboard
          </Link>
        </header>

        <div className="grid min-w-0 gap-7 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <section className="min-w-0 space-y-5">
            {user.role === Role.STUDENT ? (
              <LessonProgressControl
                key={lesson.id}
                lessonId={lesson.id}
                title={lesson.title}
                userId={user.id}
                playbackId={lesson.muxPlaybackId}
                tokens={tokens}
                initialCompleted={completedLessonIdSet.has(lesson.id)}
              />
            ) : lesson.muxPlaybackId && tokens ? (
              <MuxLessonPlayer
                playbackId={lesson.muxPlaybackId}
                title={lesson.title}
                tokens={tokens}
                userId={user.id}
              />
            ) : (
              <section className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-10 text-sm text-zinc-600">
                No video has been attached to this lesson yet.
              </section>
            )}

            <nav
              aria-label="Lesson navigation"
              className="grid grid-cols-2 gap-3"
            >
              {previousLesson ? (
                <Link
                  href={`/lesson/${previousLesson.id}`}
                  className="flex min-h-12 min-w-0 flex-col justify-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm transition hover:border-emerald-400"
                >
                  <span className="text-xs font-medium text-zinc-500">
                    Previous
                  </span>
                  <span className="truncate font-semibold text-zinc-900">
                    {previousLesson.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextLesson ? (
                <Link
                  href={`/lesson/${nextLesson.id}`}
                  className="flex min-h-12 min-w-0 flex-col justify-center rounded-md border border-zinc-300 bg-white px-4 py-2 text-right text-sm transition hover:border-emerald-400"
                >
                  <span className="text-xs font-medium text-zinc-500">Next</span>
                  <span className="truncate font-semibold text-zinc-900">
                    {nextLesson.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          </section>

          <aside className="rounded-md border border-zinc-200 bg-white shadow-sm lg:sticky lg:top-6">
            <div className="border-b border-zinc-200 p-4">
              <h2 className="text-base font-semibold">Course content</h2>
              {user.role === Role.STUDENT ? (
                <div className="mt-4">
                  <CourseProgress
                    completed={completedLessonIds.length}
                    total={courseLessons.length}
                    compact
                  />
                </div>
              ) : null}
            </div>

            <div className="max-h-[38rem] overflow-y-auto">
              {courseStructure.sections.map((section) => (
                <section key={section.id} className="border-b border-zinc-100 last:border-b-0">
                  <h3 className="px-4 pb-2 pt-4 text-xs font-semibold uppercase text-zinc-500">
                    {section.title}
                  </h3>
                  <ol className="pb-2">
                    {section.lessons.map((item) => {
                      const isCurrent = item.id === lesson.id;
                      const isCompleted = completedLessonIdSet.has(item.id);
                      const rowClassName = `flex min-h-12 items-center gap-3 px-4 py-2 text-sm transition ${
                        isCurrent
                          ? "bg-emerald-50 font-semibold text-emerald-950"
                          : "text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
                      }`;
                      const rowContent = (
                        <>
                          <span
                            aria-hidden="true"
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                              isCompleted
                                ? "border-emerald-700 bg-emerald-700"
                                : isCurrent
                                  ? "border-emerald-500 bg-white"
                                  : "border-zinc-300 bg-white"
                            }`}
                          >
                            {isCompleted ? (
                              <span className="size-1.5 rounded-full bg-white" />
                            ) : null}
                          </span>
                          <span className="min-w-0">
                            <span className="sr-only">
                              {isCompleted ? "Completed. " : ""}
                              {isCurrent ? "Current lesson. " : ""}
                            </span>
                            <span className="line-clamp-2">{item.title}</span>
                          </span>
                        </>
                      );

                      return (
                        <li key={item.id}>
                          {item.muxPlaybackId ? (
                            <Link
                              href={`/lesson/${item.id}`}
                              aria-current={isCurrent ? "page" : undefined}
                              className={rowClassName}
                            >
                              {rowContent}
                            </Link>
                          ) : (
                            <div className={`${rowClassName} opacity-60`}>
                              {rowContent}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </section>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
