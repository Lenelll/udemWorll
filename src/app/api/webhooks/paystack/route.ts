import { PaymentProvider } from "@prisma/client";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

import {
  parsePaystackCheckoutMetadata,
  verifyPaystackTransaction,
  verifyPaystackWebhookSignature,
  type PaystackTransaction,
} from "@/lib/paystack";
import { recordWebhookVerifiedPurchase } from "@/server/db/purchases";

export const runtime = "nodejs";

type PaystackRecord = Record<string, unknown>;

type PaystackChargeSuccess = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
};

function isRecord(value: unknown): value is PaystackRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseWebhookEvent(rawBody: string) {
  let payload: unknown;

  try {
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    throw new Error("Paystack webhook body is invalid JSON.");
  }

  if (!isRecord(payload) || typeof payload.event !== "string") {
    throw new Error("Paystack webhook event is invalid.");
  }

  return { event: payload.event, data: payload.data };
}

function parseChargeSuccess(value: unknown): PaystackChargeSuccess {
  if (
    !isRecord(value) ||
    typeof value.status !== "string" ||
    typeof value.reference !== "string" ||
    typeof value.amount !== "number" ||
    typeof value.currency !== "string"
  ) {
    throw new Error("Paystack charge event is invalid.");
  }

  return {
    status: value.status,
    reference: value.reference,
    amount: value.amount,
    currency: value.currency.toUpperCase(),
  };
}

function validateVerifiedPayment(
  eventTransaction: PaystackChargeSuccess,
  verifiedTransaction: PaystackTransaction,
) {
  if (
    eventTransaction.status !== "success" ||
    verifiedTransaction.status !== "success"
  ) {
    throw new Error("Paystack transaction is not successful.");
  }

  if (verifiedTransaction.reference !== eventTransaction.reference) {
    throw new Error("Paystack transaction reference does not match.");
  }

  if (verifiedTransaction.amount !== eventTransaction.amount) {
    throw new Error("Paystack event amount does not match verification.");
  }

  if (verifiedTransaction.currency !== eventTransaction.currency) {
    throw new Error("Paystack event currency does not match verification.");
  }

  const metadata = parsePaystackCheckoutMetadata(
    verifiedTransaction.metadata,
  );

  if (verifiedTransaction.amount !== metadata.unitAmount) {
    throw new Error("Paystack transaction amount does not match checkout.");
  }

  if (verifiedTransaction.currency !== metadata.currency) {
    throw new Error("Paystack transaction currency does not match checkout.");
  }

  return metadata;
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = (await headers()).get("x-paystack-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Paystack signature." },
      { status: 400 },
    );
  }

  try {
    if (!verifyPaystackWebhookSignature(rawBody, signature)) {
      return NextResponse.json(
        { error: "Invalid Paystack signature." },
        { status: 401 },
      );
    }
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Paystack webhook configuration failed." },
      { status: 500 },
    );
  }

  try {
    const event = parseWebhookEvent(rawBody);

    if (event.event !== "charge.success") {
      return NextResponse.json({ received: true });
    }

    const charge = parseChargeSuccess(event.data);
    const verifiedTransaction = await verifyPaystackTransaction(
      charge.reference,
    );
    const metadata = validateVerifiedPayment(charge, verifiedTransaction);

    await recordWebhookVerifiedPurchase({
      userId: metadata.userId,
      courseId: metadata.courseId,
      paymentProvider: PaymentProvider.PAYSTACK,
      paymentReference: verifiedTransaction.reference,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
