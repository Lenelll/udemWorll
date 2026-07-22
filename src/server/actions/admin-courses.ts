"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { assertAdmin } from "@/lib/auth";
import {
  createCourse as createCourseRecord,
  createLesson as createLessonRecord,
  createSection as createSectionRecord,
  updateCourse as updateCourseRecord,
  updateLesson as updateLessonRecord,
  updateSection as updateSectionRecord,
} from "@/server/db/courses";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(formData: FormData, key: string) {
  const value = readString(formData, key);

  return value.length > 0 ? value : null;
}

function readRequiredString(formData: FormData, key: string) {
  const value = readString(formData, key);

  if (!value) {
    throw new Error(`${key} is required.`);
  }

  return value;
}

function readPrice(formData: FormData) {
  const rawPrice = readRequiredString(formData, "price");
  const price = new Prisma.Decimal(rawPrice);

  if (price.isNegative()) {
    throw new Error("price must be zero or greater.");
  }

  return price;
}

function readOrder(formData: FormData) {
  const order = Number.parseInt(readRequiredString(formData, "order"), 10);

  if (!Number.isInteger(order) || order < 0) {
    throw new Error("order must be zero or greater.");
  }

  return order;
}

export async function createCourse(formData: FormData) {
  await assertAdmin();

  const course = await createCourseRecord({
    title: readRequiredString(formData, "title"),
    description: readRequiredString(formData, "description"),
    price: readPrice(formData),
    published: formData.get("published") === "on",
  });

  revalidatePath("/admin");
  redirect(`/admin/courses/${course.id}`);
}

export async function updateCourse(formData: FormData) {
  await assertAdmin();

  const courseId = readRequiredString(formData, "courseId");

  await updateCourseRecord(courseId, {
    title: readRequiredString(formData, "title"),
    description: readRequiredString(formData, "description"),
    price: readPrice(formData),
    published: formData.get("published") === "on",
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function createSection(formData: FormData) {
  await assertAdmin();

  const courseId = readRequiredString(formData, "courseId");

  await createSectionRecord({
    courseId,
    title: readRequiredString(formData, "title"),
    order: readOrder(formData),
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function updateSection(formData: FormData) {
  await assertAdmin();

  const courseId = readRequiredString(formData, "courseId");
  const sectionId = readRequiredString(formData, "sectionId");

  await updateSectionRecord(sectionId, {
    title: readRequiredString(formData, "title"),
    order: readOrder(formData),
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function createLesson(formData: FormData) {
  await assertAdmin();

  const courseId = readRequiredString(formData, "courseId");

  await createLessonRecord({
    sectionId: readRequiredString(formData, "sectionId"),
    title: readRequiredString(formData, "title"),
    muxPlaybackId: readOptionalString(formData, "muxPlaybackId"),
  });

  revalidatePath(`/admin/courses/${courseId}`);
}

export async function updateLesson(formData: FormData) {
  await assertAdmin();

  const courseId = readRequiredString(formData, "courseId");
  const lessonId = readRequiredString(formData, "lessonId");

  await updateLessonRecord(lessonId, {
    title: readRequiredString(formData, "title"),
    muxPlaybackId: readOptionalString(formData, "muxPlaybackId"),
  });

  revalidatePath(`/admin/courses/${courseId}`);
}
