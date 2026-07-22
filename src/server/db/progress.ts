import { db } from "@/server/db/prisma";

export async function getLessonProgress(userId: string, lessonId: string) {
  const progress = await db.progress.findUnique({
    where: {
      userId_lessonId: {
        userId,
        lessonId,
      },
    },
    select: { completed: true },
  });

  return progress?.completed ?? false;
}

export async function listCompletedLessonIds(
  userId: string,
  courseId: string,
) {
  const progress = await db.progress.findMany({
    where: {
      userId,
      completed: true,
      lesson: {
        section: { courseId },
      },
    },
    select: { lessonId: true },
  });

  return progress.map((item) => item.lessonId);
}

export async function setLessonProgress(input: {
  userId: string;
  lessonId: string;
  completed: boolean;
}) {
  return db.progress.upsert({
    where: {
      userId_lessonId: {
        userId: input.userId,
        lessonId: input.lessonId,
      },
    },
    update: { completed: input.completed },
    create: input,
    select: { completed: true },
  });
}
