"use server";

import { randomUUID } from "node:crypto";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import {
  getAppUrl,
  getPaystackCurrency,
  initializePaystackTransaction,
} from "@/lib/paystack";
import { getCourseForCheckout } from "@/server/db/courses";
import { getUserCoursePurchase } from "@/server/db/purchases";

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${key} is required.`);
  }

  return value.trim();
}

function toPaystackSubunit(price: Prisma.Decimal) {
  return price.mul(100).toDecimalPlaces(0).toNumber();
}

export async function createPaystackCheckout(formData: FormData) {
  const courseId = readRequiredString(formData, "courseId");
  const user = await requireUser(`/course/${courseId}`);
  const course = await getCourseForCheckout(courseId);

  if (!course) {
    throw new Error("Course is not available for checkout.");
  }

  if (course.price.lte(0)) {
    throw new Error("Course price must be greater than zero for checkout.");
  }

  const existingPurchase = await getUserCoursePurchase({
    userId: user.id,
    courseId: course.id,
  });

  if (existingPurchase) {
    redirect(`/course/${course.id}?owned=1`);
  }

  if (!user.email) {
    throw new Error("An email address is required for Paystack checkout.");
  }

  const appUrl = getAppUrl();
  const currency = getPaystackCurrency();
  const unitAmount = toPaystackSubunit(course.price);
  const reference = `course-${randomUUID()}`;
  const metadata = {
    userId: user.id,
    courseId: course.id,
    unitAmount,
    currency,
  };

  const transaction = await initializePaystackTransaction({
    email: user.email,
    amount: unitAmount,
    currency,
    reference,
    callbackUrl: `${appUrl}/course/${course.id}?checkout=processing`,
    cancelUrl: `${appUrl}/course/${course.id}?checkout=cancelled`,
    metadata,
  });

  redirect(transaction.authorizationUrl);
}
