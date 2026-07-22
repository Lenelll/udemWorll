import { Role } from "@prisma/client";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { MuxLessonPlayer } from "@/components/mux-lesson-player";
import { requireUser } from "@/lib/auth";
import { createMuxPlaybackTokens } from "@/lib/mux";
import { getLessonForPlayback } from "@/server/db/courses";
import { hasPurchased } from "@/server/db/purchases";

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

  const tokens = lesson.muxPlaybackId
    ? await createMuxPlaybackTokens(lesson.muxPlaybackId)
    : null;

  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-8 text-zinc-950">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="border-b border-zinc-200 pb-5">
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
        </header>

        {lesson.muxPlaybackId && tokens ? (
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
      </div>
    </main>
  );
}
