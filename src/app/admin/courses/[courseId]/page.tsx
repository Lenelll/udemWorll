import Link from "next/link";
import { notFound } from "next/navigation";

import { SubmitButton } from "@/components/submit-button";
import {
  createSection,
  updateCourse,
  updateLesson,
  updateSection,
} from "@/server/actions/admin-courses";
import { getCourseStructure } from "@/server/db/courses";
import { LessonVideoUploadForm } from "./lesson-video-upload-form";

export const dynamic = "force-dynamic";

type CourseAdminPageProps = {
  params: Promise<{ courseId: string }>;
};

const inputClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

const textareaClass =
  "min-h-28 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

export default async function CourseAdminPage({
  params,
}: CourseAdminPageProps) {
  const { courseId } = await params;
  const course = await getCourseStructure(courseId);

  if (!course) {
    notFound();
  }

  const nextSectionOrder =
    course.sections.length === 0
      ? 0
      : Math.max(...course.sections.map((section) => section.order)) + 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-sm font-semibold text-emerald-800 transition hover:text-emerald-950"
          >
            Back to courses
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-normal">
            {course.title}
          </h1>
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

      <section className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm">
        <form action={updateCourse} className="grid gap-4 lg:grid-cols-2">
          <input type="hidden" name="courseId" value={course.id} />

          <div className="space-y-2 lg:col-span-2">
            <label className="block text-sm font-medium text-zinc-800" htmlFor="title">
              Title
            </label>
            <input
              id="title"
              name="title"
              defaultValue={course.title}
              required
              className={inputClass}
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <label
              className="block text-sm font-medium text-zinc-800"
              htmlFor="description"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              defaultValue={course.description}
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
              defaultValue={course.price.toString()}
              required
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-3 self-end text-sm font-medium text-zinc-800">
            <input
              name="published"
              type="checkbox"
              defaultChecked={course.published}
              className="size-4 rounded border-zinc-300 text-emerald-700 focus:ring-emerald-700"
            />
            Published
          </label>

          <div className="lg:col-span-2">
            <SubmitButton pendingLabel="Saving...">Save course</SubmitButton>
          </div>
        </form>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-normal">Sections</h2>
            <p className="mt-1 text-sm text-zinc-600">
              {course.sections.length}{" "}
              {course.sections.length === 1 ? "section" : "sections"}
            </p>
          </div>

          {course.sections.length === 0 ? (
            <div className="rounded-md border border-dashed border-zinc-300 bg-white px-4 py-8 text-sm text-zinc-600">
              No sections yet.
            </div>
          ) : (
            <div className="space-y-4">
              {course.sections.map((section) => (
                <section
                  key={section.id}
                  className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
                >
                  <form
                    action={updateSection}
                    className="grid gap-3 sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
                  >
                    <input type="hidden" name="courseId" value={course.id} />
                    <input type="hidden" name="sectionId" value={section.id} />

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-zinc-800"
                        htmlFor={`order-${section.id}`}
                      >
                        Order
                      </label>
                      <input
                        id={`order-${section.id}`}
                        name="order"
                        type="number"
                        min="0"
                        defaultValue={section.order}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        className="block text-sm font-medium text-zinc-800"
                        htmlFor={`section-${section.id}`}
                      >
                        Title
                      </label>
                      <input
                        id={`section-${section.id}`}
                        name="title"
                        defaultValue={section.title}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-end">
                      <SubmitButton
                        pendingLabel="Saving..."
                        className="inline-flex h-11 w-full items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:border-emerald-500 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        Save
                      </SubmitButton>
                    </div>
                  </form>

                  <div className="mt-5 space-y-3">
                    <h3 className="text-sm font-semibold text-zinc-800">
                      Lessons
                    </h3>

                    {section.lessons.length === 0 ? (
                      <p className="text-sm text-zinc-500">No lessons yet.</p>
                    ) : (
                      <div className="divide-y divide-zinc-200 rounded-md border border-zinc-200">
                        {section.lessons.map((lesson) => (
                          <form
                            key={lesson.id}
                            action={updateLesson}
                            className="grid gap-3 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
                          >
                            <input type="hidden" name="courseId" value={course.id} />
                            <input type="hidden" name="lessonId" value={lesson.id} />

                            <div className="space-y-2">
                              <label
                                className="block text-sm font-medium text-zinc-800"
                                htmlFor={`lesson-${lesson.id}`}
                              >
                                Title
                              </label>
                              <input
                                id={`lesson-${lesson.id}`}
                                name="title"
                                defaultValue={lesson.title}
                                required
                                className={inputClass}
                              />
                            </div>

                            <div className="space-y-2">
                              <label
                                className="block text-sm font-medium text-zinc-800"
                                htmlFor={`playback-${lesson.id}`}
                              >
                                Mux playback ID
                              </label>
                              <input
                                id={`playback-${lesson.id}`}
                                name="muxPlaybackId"
                                defaultValue={lesson.muxPlaybackId ?? ""}
                                className={inputClass}
                              />
                            </div>

                            <div className="flex items-end">
                              <SubmitButton
                                pendingLabel="Saving..."
                                className="inline-flex h-11 w-full items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-800 transition hover:border-emerald-500 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
                              >
                                Save
                              </SubmitButton>
                            </div>
                          </form>
                        ))}
                      </div>
                    )}

                    <LessonVideoUploadForm
                      courseId={course.id}
                      sectionId={section.id}
                    />
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <form
            action={createSection}
            className="space-y-4 rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
          >
            <input type="hidden" name="courseId" value={course.id} />
            <h2 className="text-base font-semibold">Create section</h2>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-zinc-800"
                htmlFor="new-section-title"
              >
                Title
              </label>
              <input
                id="new-section-title"
                name="title"
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label
                className="block text-sm font-medium text-zinc-800"
                htmlFor="new-section-order"
              >
                Order
              </label>
              <input
                id="new-section-order"
                name="order"
                type="number"
                min="0"
                defaultValue={nextSectionOrder}
                required
                className={inputClass}
              />
            </div>

            <SubmitButton pendingLabel="Creating...">Create section</SubmitButton>
          </form>
        </aside>
      </section>
    </div>
  );
}
