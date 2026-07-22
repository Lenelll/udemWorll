import { Role } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CourseProgress } from "@/components/course-progress";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentUser } from "@/lib/auth";
import { formatCoursePrice } from "@/lib/money";
import { createPaystackCheckout } from "@/server/actions/checkout";
import { getPublishedCourseDetails } from "@/server/db/courses";
import { getUserCoursePurchase } from "@/server/db/purchases";
import { listCompletedLessonIds } from "@/server/db/progress";

export const dynamic = "force-dynamic";

type CoursePageProps = {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readSearchValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CoursePage({
  params,
  searchParams,
}: CoursePageProps) {
  const { courseId } = await params;
  const query = await searchParams;
  const course = await getPublishedCourseDetails(courseId);

  if (!course) {
    notFound();
  }

  const user = await getCurrentUser();
  const purchase = user
    ? await getUserCoursePurchase({ userId: user.id, courseId: course.id })
    : null;
  const checkoutStatus = readSearchValue(query.checkout);
  const isPaid = course.price.gt(0);
  const hasCourseAccess = Boolean(
    purchase || !isPaid || user?.role === Role.ADMIN,
  );
  const completedLessonIds =
    user?.role === Role.STUDENT && hasCourseAccess
      ? await listCompletedLessonIds(user.id, course.id)
      : [];
  const completedLessonIdSet = new Set(completedLessonIds);
  const lessons = course.sections.flatMap((section) => section.lessons);
  const playableLessons = lessons.filter((lesson) => lesson.muxPlaybackId);
  const nextLesson =
    playableLessons.find(
      (lesson) => !completedLessonIdSet.has(lesson.id),
    ) ?? playableLessons[0];

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-semibold text-emerald-800">
              KNUST Engineering Innovation Centre
            </Link>
            <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-normal">
              {course.title}
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="w-fit rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-950"
          >
            Dashboard
          </Link>
        </header>

        {checkoutStatus === "processing" ? (
          purchase ? (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Payment confirmed. This course is now on your account.
            </p>
          ) : (
            <p className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Paystack is confirming the payment. Access updates after webhook
              verification.
            </p>
          )
        ) : null}

        {checkoutStatus === "cancelled" ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Checkout was cancelled.
          </p>
        ) : null}

        {readSearchValue(query.owned) === "1" ? (
          <p className="rounded-md border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
            This course is already on your account.
          </p>
        ) : null}

        {readSearchValue(query.access) === "required" ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Purchase this course before opening its lessons.
          </p>
        ) : null}

        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <article className="space-y-6">
            <p className="max-w-3xl text-base leading-7 text-zinc-600">
              {course.description}
            </p>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold tracking-normal">Lessons</h2>
              {course.sections.length === 0 ? (
                <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
                  No lessons published yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {course.sections.map((section) => (
                    <section
                      key={section.id}
                      className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
                    >
                      <h3 className="text-base font-semibold">
                        {section.title}
                      </h3>
                      {section.lessons.length === 0 ? (
                        <p className="mt-3 text-sm text-zinc-500">
                          No lessons yet.
                        </p>
                      ) : (
                        <ol className="mt-3 space-y-2">
                          {section.lessons.map((lesson) => {
                            const canOpenLesson = Boolean(
                              hasCourseAccess && lesson.muxPlaybackId,
                            );
                            const isCompleted = completedLessonIdSet.has(
                              lesson.id,
                            );

                            return (
                              <li
                                key={lesson.id}
                                className="rounded-md bg-zinc-50 text-sm text-zinc-700"
                              >
                                {canOpenLesson ? (
                                  <Link
                                    href={`/lesson/${lesson.id}`}
                                    className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 font-medium transition hover:text-emerald-800"
                                  >
                                    <span className="flex min-w-0 items-center gap-3">
                                      <span
                                        aria-hidden="true"
                                        className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                                          isCompleted
                                            ? "border-emerald-700 bg-emerald-700"
                                            : "border-zinc-300 bg-white"
                                        }`}
                                      >
                                        {isCompleted ? (
                                          <span className="size-1.5 rounded-full bg-white" />
                                        ) : null}
                                      </span>
                                      <span>
                                        <span className="sr-only">
                                          {isCompleted ? "Completed. " : ""}
                                        </span>
                                        {lesson.title}
                                      </span>
                                    </span>
                                    <span className="text-xs font-semibold uppercase text-emerald-800">
                                      {isCompleted ? "Complete" : "Play"}
                                    </span>
                                  </Link>
                                ) : (
                                  <div className="flex min-h-11 items-center justify-between gap-3 px-3 py-2">
                                    <span>{lesson.title}</span>
                                    {hasCourseAccess && !lesson.muxPlaybackId ? (
                                      <span className="text-xs font-semibold uppercase text-zinc-500">
                                        Video pending
                                      </span>
                                    ) : null}
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
          </article>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-zinc-500">Price</p>
              <p className="mt-2 text-3xl font-semibold tracking-normal">
                {formatCoursePrice(course.price)}
              </p>

              {user?.role === Role.STUDENT && hasCourseAccess ? (
                <div className="mt-5 border-t border-zinc-100 pt-5">
                  <CourseProgress
                    completed={completedLessonIds.length}
                    total={lessons.length}
                  />
                </div>
              ) : null}

              <div className="mt-5">
                {hasCourseAccess ? (
                  nextLesson ? (
                    <Link
                      href={
                        user
                          ? `/lesson/${nextLesson.id}`
                          : `/login?callbackUrl=${encodeURIComponent(`/lesson/${nextLesson.id}`)}`
                      }
                      className="inline-flex h-11 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-700"
                    >
                      {!user
                        ? "Sign in to start"
                        : completedLessonIds.length === lessons.length &&
                            lessons.length > 0
                          ? "Review course"
                          : completedLessonIds.length > 0
                            ? "Continue course"
                            : "Start course"}
                    </Link>
                  ) : (
                    <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-600">
                      No playable lessons are available yet.
                    </p>
                  )
                ) : isPaid ? (
                  <form action={createPaystackCheckout}>
                    <input type="hidden" name="courseId" value={course.id} />
                    <SubmitButton
                      pendingLabel="Opening checkout..."
                      className="inline-flex h-11 w-full items-center justify-center rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Buy course
                    </SubmitButton>
                  </form>
                ) : (
                  <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-600">
                    Checkout is unavailable for this course.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
