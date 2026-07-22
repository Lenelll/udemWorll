"use server";

import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/auth";
import { getLessonForPlayback } from "@/server/db/courses";
import { hasPurchased } from "@/server/db/purchases";
import { setLessonProgress as setLessonProgressRecord } from "@/server/db/progress";

type LessonProgressInput = {
  lessonId: string;
  completed: boolean;
};

function readLessonProgressInput(input: LessonProgressInput) {
  const lessonId =
    typeof input?.lessonId === "string" ? input.lessonId.trim() : "";

  if (!lessonId || typeof input?.completed !== "boolean") {
    throw new Error("A lesson and completion state are required.");
  }

  return { lessonId, completed: input.completed };
}

export async function updateLessonProgress(input: LessonProgressInput) {
  const user = await getCurrentUser();

  if (!user || user.role !== Role.STUDENT) {
    throw new Error("Student access is required.");
  }

  const progressInput = readLessonProgressInput(input);
  const lesson = await getLessonForPlayback(progressInput.lessonId);

  if (!lesson || !lesson.section.course.published) {
    throw new Error("Lesson not found.");
  }

  const course = lesson.section.course;
  const hasAccess =
    course.price.lte(0) || (await hasPurchased(user.id, course.id));

  if (!hasAccess) {
    throw new Error("Purchase this course before updating progress.");
  }

  const progress = await setLessonProgressRecord({
    userId: user.id,
    lessonId: lesson.id,
    completed: progressInput.completed,
  });

  revalidatePath("/dashboard");
  revalidatePath(`/course/${course.id}`);
  revalidatePath(`/lesson/${lesson.id}`);

  return progress;
}
