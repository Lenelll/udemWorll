import Link from "next/link";

import { formatCoursePrice } from "@/lib/money";
import { listPublishedCourses } from "@/server/db/courses";

export const dynamic = "force-dynamic";

export default async function Home() {
  const courses = await listPublishedCourses();

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-14">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-semibold text-emerald-800">
            KNUST Engineering Innovation Centre
          </p>
          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link
              href="/login"
              className="rounded-md border border-zinc-300 px-3 py-2 text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-950"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md bg-emerald-700 px-3 py-2 text-white transition hover:bg-emerald-800"
            >
              Create account
            </Link>
          </nav>
        </header>

        <section className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-semibold leading-tight tracking-normal text-zinc-950 sm:text-5xl">
              Engineering courses for practical innovation.
            </h1>
            <p className="mt-5 text-base leading-7 text-zinc-600 sm:text-lg">
              Learn practical engineering methods through structured courses
              from the KNUST innovation community.
            </p>
          </div>

          <div className="rounded-md border border-zinc-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500">Learning portal</p>
            <p className="mt-2 text-lg font-semibold text-zinc-950">
              Continue your coursework
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Link
                href="/dashboard"
                className="rounded-md bg-zinc-900 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-zinc-700"
              >
                Open dashboard
              </Link>
              <Link
                href="/admin"
                className="rounded-md border border-zinc-300 px-4 py-3 text-center text-sm font-semibold text-zinc-800 transition hover:border-emerald-500 hover:text-emerald-800"
              >
                Open admin
              </Link>
            </div>
          </div>
        </section>

        <section className="space-y-4 border-t border-zinc-200 pt-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-normal">Courses</h2>
            <p className="mt-1 text-sm text-zinc-600">
              {courses.length} published{" "}
              {courses.length === 1 ? "course" : "courses"}
            </p>
          </div>

          {courses.length === 0 ? (
            <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
              No published courses yet.
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {courses.map((course) => (
                <Link
                  key={course.id}
                  href={`/course/${course.id}`}
                  className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-semibold text-zinc-950">
                      {course.title}
                    </h3>
                    <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">
                      {formatCoursePrice(course.price)}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-600">
                    {course.description}
                  </p>
                  <p className="mt-4 text-sm font-medium text-zinc-700">
                    {course._count.sections}{" "}
                    {course._count.sections === 1 ? "section" : "sections"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
