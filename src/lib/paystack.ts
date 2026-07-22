import { createHmac, timingSafeEqual } from "node:crypto";

const PAYSTACK_API_URL = "https://api.paystack.co";
const PAYSTACK_REFERENCE_PATTERN = /^[A-Za-z0-9.=-]+$/;

type PaystackRecord = Record<string, unknown>;

export type PaystackCheckoutMetadata = {
  userId: string;
  courseId: string;
  unitAmount: number;
  currency: string;
};

export type PaystackTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata: unknown;
};

type InitializeTransactionInput = {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  cancelUrl: string;
  metadata: PaystackCheckoutMetadata;
};

function isRecord(value: unknown): value is PaystackRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getPaystackErrorMessage(payload: unknown, fallback: string) {
  if (isRecord(payload) && typeof payload.message === "string") {
    return payload.message;
  }

  return fallback;
}

function isPaystackReference(reference: string) {
  return (
    reference.length > 0 &&
    reference.length <= 100 &&
    PAYSTACK_REFERENCE_PATTERN.test(reference)
  );
}

async function paystackRequest(path: string, init?: RequestInit) {
  const response = await fetch(`${PAYSTACK_API_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getPaystackSecretKey()}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const payload: unknown = await response.json().catch(() => null);

  if (
    !response.ok ||
    !isRecord(payload) ||
    payload.status !== true ||
    !("data" in payload)
  ) {
    throw new Error(
      getPaystackErrorMessage(payload, "Paystack request failed."),
    );
  }

  return payload.data;
}

export function getPaystackSecretKey() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();

  if (!secretKey) {
    throw new Error("PAYSTACK_SECRET_KEY is required.");
  }

  return secretKey;
}

export function getPaystackCurrency() {
  const currency = (process.env.PAYSTACK_CURRENCY ?? "GHS")
    .trim()
    .toUpperCase();

  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new Error("PAYSTACK_CURRENCY must be a three-letter currency code.");
  }

  return currency;
}

export function getAppUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000";
  const appUrl = new URL(configuredUrl);

  if (!["http:", "https:"].includes(appUrl.protocol)) {
    throw new Error("Application URL must use HTTP or HTTPS.");
  }

  return appUrl.toString().replace(/\/$/, "");
}

export async function initializePaystackTransaction(
  input: InitializeTransactionInput,
) {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error("Paystack amount must be a positive integer.");
  }

  if (!isPaystackReference(input.reference)) {
    throw new Error("Paystack transaction reference is invalid.");
  }

  const data = await paystackRequest("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: input.amount.toString(),
      currency: input.currency,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: JSON.stringify({
        ...input.metadata,
        cancel_action: input.cancelUrl,
      }),
    }),
  });

  if (
    !isRecord(data) ||
    typeof data.authorization_url !== "string" ||
    typeof data.reference !== "string" ||
    data.reference !== input.reference
  ) {
    throw new Error("Paystack returned an invalid initialization response.");
  }

  return {
    authorizationUrl: data.authorization_url,
    reference: data.reference,
  };
}

export async function verifyPaystackTransaction(reference: string) {
  if (!isPaystackReference(reference)) {
    throw new Error("Paystack transaction reference is invalid.");
  }

  const data = await paystackRequest(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );

  if (
    !isRecord(data) ||
    typeof data.status !== "string" ||
    typeof data.reference !== "string" ||
    typeof data.amount !== "number" ||
    typeof data.currency !== "string"
  ) {
    throw new Error("Paystack returned an invalid verification response.");
  }

  return {
    status: data.status,
    reference: data.reference,
    amount: data.amount,
    currency: data.currency.toUpperCase(),
    metadata: data.metadata,
  } satisfies PaystackTransaction;
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string,
) {
  if (!/^[a-f0-9]{128}$/i.test(signature)) {
    return false;
  }

  const expected = Buffer.from(
    createHmac("sha512", getPaystackSecretKey())
      .update(rawBody)
      .digest("hex"),
    "hex",
  );
  const received = Buffer.from(signature, "hex");

  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}

export function parsePaystackCheckoutMetadata(
  value: unknown,
): PaystackCheckoutMetadata {
  let metadata = value;

  if (typeof metadata === "string") {
    try {
      metadata = JSON.parse(metadata) as unknown;
    } catch {
      throw new Error("Paystack transaction metadata is invalid.");
    }
  }

  if (!isRecord(metadata)) {
    throw new Error("Paystack transaction metadata is missing.");
  }

  const userId = metadata.userId;
  const courseId = metadata.courseId;
  const unitAmount = Number(metadata.unitAmount);
  const currency =
    typeof metadata.currency === "string"
      ? metadata.currency.toUpperCase()
      : "";

  if (
    typeof userId !== "string" ||
    !userId ||
    typeof courseId !== "string" ||
    !courseId ||
    !Number.isSafeInteger(unitAmount) ||
    unitAmount <= 0 ||
    !/^[A-Z]{3}$/.test(currency)
  ) {
    throw new Error("Paystack transaction metadata is invalid.");
  }

  return { userId, courseId, unitAmount, currency };
}
