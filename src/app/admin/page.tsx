import Link from "next/link";

import { SubmitButton } from "@/components/submit-button";
import { formatCoursePrice } from "@/lib/money";
import { createCourse } from "@/server/actions/admin-courses";
import { listCoursesForAdmin } from "@/server/db/courses";

export const dynamic = "force-dynamic";

const inputClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

const textareaClass =
  "min-h-28 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

export default async function AdminPage() {
  const courses = await listCoursesForAdmin();

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-normal">Courses</h1>
            <p className="mt-1 text-sm text-zinc-600">
              {courses.length} {courses.length === 1 ? "course" : "courses"}
            </p>
          </div>
        </div>

        <div className="grid gap-3">
          {courses.length === 0 ? (
            <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
              No courses yet.
            </div>
          ) : (
            courses.map((course) => {
              const lessonCount = course.sections.reduce(
                (total, section) => total + section._count.lessons,
                0,
              );

              return (
                <Link
                  key={course.id}
                  href={`/admin/courses/${course.id}`}
                  className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:shadow"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-zinc-950">
                        {course.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-zinc-600">
                        {course.description}
                      </p>
                    </div>
                    <span
                      className={
                        course.published
                          ? "inline-flex w-fit rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800"
                          : "inline-flex w-fit rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800"
                      }
                    >
                      {course.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-zinc-600 sm:grid-cols-4">
                    <span>{formatCoursePrice(course.price)}</span>
                    <span>
                      {course.sections.length}{" "}
                      {course.sections.length === 1 ? "section" : "sections"}
                    </span>
                    <span>
                      {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
                    </span>
                    <span>
                      {course._count.purchases}{" "}
                      {course._count.purchases === 1 ? "purchase" : "purchases"}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </section>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <form
          action={createCourse}
          className="space-y-4 rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
        >
          <h2 className="text-base font-semibold">Create course</h2>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-800" htmlFor="title">
              Title
            </label>
            <input id="title" name="title" required className={inputClass} />
          </div>

          <div className="space-y-2">
            <label
              className="block text-sm font-medium text-zinc-800"
              htmlFor="description"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              required
              className={textareaClass}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-800" htmlFor="price">
              Price
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0.00"
              required
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-3 text-sm font-medium text-zinc-800">
            <input
              name="published"
              type="checkbox"
              className="size-4 rounded border-zinc-300 text-emerald-700 focus:ring-emerald-700"
            />
            Published
          </label>

          <SubmitButton pendingLabel="Creating...">Create course</SubmitButton>
        </form>
      </aside>
    </div>
  );
}
