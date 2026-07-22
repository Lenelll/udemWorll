import type { Prisma } from "@prisma/client";

import { db } from "@/server/db/prisma";

export type CourseInput = {
  title: string;
  description: string;
  price: Prisma.Decimal;
  published: boolean;
};

export type SectionInput = {
  courseId: string;
  title: string;
  order: number;
};

export type LessonInput = {
  sectionId: string;
  title: string;
  muxPlaybackId: string | null;
};

export type StudentDashboardCourse = {
  id: string;
  title: string;
  description: string;
  price: Prisma.Decimal;
  sectionCount: number;
  lessonCount: number;
  completedLessonCount: number;
  accessType: "PURCHASED" | "FREE" | null;
};

export async function listCoursesForAdmin() {
  return db.course.findMany({
    include: {
      sections: {
        include: {
          _count: {
            select: { lessons: true },
          },
        },
        orderBy: { order: "asc" },
      },
      _count: {
        select: { purchases: true },
      },
    },
    orderBy: { title: "asc" },
  });
}

export async function listPublishedCourses() {
  return db.course.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      _count: {
        select: { sections: true },
      },
    },
    orderBy: { title: "asc" },
  });
}

export async function listStudentDashboardCourses(userId: string) {
  const courses = await db.course.findMany({
    where: { published: true },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
      purchases: {
        where: { userId },
        select: { id: true },
      },
      sections: {
        select: {
          lessons: {
            select: {
              progress: {
                where: {
                  userId,
                  completed: true,
                },
                select: { lessonId: true },
              },
            },
          },
        },
      },
      _count: {
        select: { sections: true },
      },
    },
    orderBy: { title: "asc" },
  });

  const enrolled: StudentDashboardCourse[] = [];
  const available: StudentDashboardCourse[] = [];

  for (const course of courses) {
    const lessons = course.sections.flatMap((section) => section.lessons);
    const completedLessonCount = lessons.filter(
      (lesson) => lesson.progress.length > 0,
    ).length;
    const accessType: StudentDashboardCourse["accessType"] =
      course.purchases.length > 0
        ? "PURCHASED"
        : course.price.lte(0)
          ? "FREE"
          : null;
    const dashboardCourse = {
      id: course.id,
      title: course.title,
      description: course.description,
      price: course.price,
      sectionCount: course._count.sections,
      lessonCount: lessons.length,
      completedLessonCount,
      accessType,
    };

    if (accessType) {
      enrolled.push(dashboardCourse);
    } else {
      available.push(dashboardCourse);
    }
  }

  return { enrolled, available };
}

export async function getCourseStructure(courseId: string) {
  return db.course.findUnique({
    where: { id: courseId },
    include: {
      sections: {
        include: {
          lessons: {
            orderBy: { title: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });
}

export async function getPublishedCourseDetails(courseId: string) {
  return db.course.findFirst({
    where: {
      id: courseId,
      published: true,
    },
    include: {
      sections: {
        include: {
          lessons: {
            orderBy: { title: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });
}

export async function getLessonForPlayback(lessonId: string) {
  return db.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      title: true,
      muxPlaybackId: true,
      section: {
        select: {
          id: true,
          title: true,
          course: {
            select: {
              id: true,
              title: true,
              price: true,
              published: true,
            },
          },
        },
      },
    },
  });
}

export async function getCourseForCheckout(courseId: string) {
  return db.course.findFirst({
    where: {
      id: courseId,
      published: true,
    },
    select: {
      id: true,
      title: true,
      description: true,
      price: true,
    },
  });
}

export async function createCourse(input: CourseInput) {
  return db.course.create({ data: input });
}

export async function updateCourse(courseId: string, input: CourseInput) {
  return db.course.update({
    where: { id: courseId },
    data: input,
  });
}

export async function createSection(input: SectionInput) {
  return db.section.create({ data: input });
}

export async function updateSection(
  sectionId: string,
  input: Omit<SectionInput, "courseId">,
) {
  return db.section.update({
    where: { id: sectionId },
    data: input,
  });
}

export async function createLesson(input: LessonInput) {
  return db.lesson.create({ data: input });
}

export async function updateLesson(
  lessonId: string,
  input: Omit<LessonInput, "sectionId">,
) {
  return db.lesson.update({
    where: { id: lessonId },
    data: input,
  });
}
