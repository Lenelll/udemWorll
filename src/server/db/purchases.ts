import { PaymentProvider } from "@prisma/client";

import { db } from "@/server/db/prisma";

export async function hasPurchased(userId: string, courseId: string) {
  const purchase = await db.purchase.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    select: { id: true },
  });

  return purchase !== null;
}

export async function getUserCoursePurchase(input: {
  userId: string;
  courseId: string;
}) {
  return db.purchase.findUnique({
    where: {
      userId_courseId: {
        userId: input.userId,
        courseId: input.courseId,
      },
    },
  });
}

export async function recordWebhookVerifiedPurchase(input: {
  userId: string;
  courseId: string;
  paymentProvider: PaymentProvider;
  paymentReference: string;
}) {
  return db.purchase.upsert({
    where: {
      userId_courseId: {
        userId: input.userId,
        courseId: input.courseId,
      },
    },
    update: {
      paymentProvider: input.paymentProvider,
      paymentReference: input.paymentReference,
    },
    create: {
      userId: input.userId,
      courseId: input.courseId,
      paymentProvider: input.paymentProvider,
      paymentReference: input.paymentReference,
    },
  });
}
