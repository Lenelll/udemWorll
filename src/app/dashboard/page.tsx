import { Role } from "@prisma/client";
import Link from "next/link";

import { CourseProgress } from "@/components/course-progress";
import { requireUser } from "@/lib/auth";
import { formatCoursePrice } from "@/lib/money";
import {
  listStudentDashboardCourses,
  type StudentDashboardCourse,
} from "@/server/db/courses";

export const dynamic = "force-dynamic";

function formatSectionCount(count: number) {
  return `${count} ${count === 1 ? "section" : "sections"}`;
}

function DashboardCourseCard({ course }: { course: StudentDashboardCourse }) {
  const hasAccess = course.accessType !== null;
  const accessLabel =
    course.accessType === "PURCHASED"
      ? "Purchased"
      : course.accessType === "FREE"
        ? "Free access"
        : formatCoursePrice(course.price);

  return (
    <Link
      href={`/course/${course.id}`}
      className="group flex min-h-56 flex-col justify-between rounded-md border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 text-base font-semibold text-zinc-950">
            {course.title}
          </h3>
          <span
            className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold ${
              hasAccess
                ? "bg-emerald-50 text-emerald-800"
                : "bg-zinc-100 text-zinc-700"
            }`}
          >
            {accessLabel}
          </span>
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-600">
          {course.description}
        </p>

        {hasAccess ? (
          <div className="mt-5">
            <CourseProgress
              completed={course.completedLessonCount}
              total={course.lessonCount}
              compact
            />
          </div>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-zinc-100 pt-4 text-sm">
        <span className="text-zinc-500">
          {formatSectionCount(course.sectionCount)} / {course.lessonCount}{" "}
          {course.lessonCount === 1 ? "lesson" : "lessons"}
        </span>
        <span className="font-semibold text-emerald-800 transition group-hover:text-emerald-950">
          {hasAccess ? "Open course" : "View course"}
        </span>
      </div>
    </Link>
  );
}

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const isAdmin = user.role === Role.ADMIN;
  const studentCourses =
    user.role === Role.STUDENT
      ? await listStudentDashboardCourses(user.id)
      : null;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-semibold text-emerald-800">
              KNUST Engineering Innovation Centre
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal">
              Dashboard
            </h1>
          </div>

          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link
              href="/profile"
              className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-950"
            >
              Profile
            </Link>
            {isAdmin ? (
              <Link
                href="/admin"
                className="rounded-md bg-emerald-700 px-3 py-2 text-white transition hover:bg-emerald-800"
              >
                Admin
              </Link>
            ) : null}
            <Link
              href="/api/auth/signout"
              prefetch={false}
              className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-950"
            >
              Sign out
            </Link>
          </nav>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Signed in as</p>
            <p className="mt-2 break-words text-lg font-semibold">{user.email}</p>
          </div>

          <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Role</p>
            <p className="mt-2 text-lg font-semibold">{user.role}</p>
          </div>
        </section>

        {studentCourses ? (
          <>
            <section className="space-y-4 border-t border-zinc-200 pt-8">
              <div>
                <h2 className="text-xl font-semibold tracking-normal">
                  Your courses
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {studentCourses.enrolled.length} enrolled
                </p>
              </div>

              {studentCourses.enrolled.length === 0 ? (
                <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
                  You are not enrolled in a course yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {studentCourses.enrolled.map((course) => (
                    <DashboardCourseCard key={course.id} course={course} />
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4 border-t border-zinc-200 pt-8">
              <div>
                <h2 className="text-xl font-semibold tracking-normal">
                  Available courses
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {studentCourses.available.length} available
                </p>
              </div>

              {studentCourses.available.length === 0 ? (
                <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
                  You already have access to every published course.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {studentCourses.available.map((course) => (
                    <DashboardCourseCard key={course.id} course={course} />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
