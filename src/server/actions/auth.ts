"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { hashPassword } from "@/lib/password";
import { createRegisteredUser } from "@/server/db/users";

export type RegisterState = {
  error?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

export async function registerUser(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const email = readRequiredString(formData, "email").toLowerCase();
  const password = readRequiredString(formData, "password");

  if (!EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }

  if (password.length < 8) {
    return { error: "Use at least 8 characters for the password." };
  }

  try {
    await createRegisteredUser({
      email,
      passwordHash: hashPassword(password),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "An account with that email already exists." };
    }

    throw error;
  }

  redirect(`/login?registered=1&email=${encodeURIComponent(email)}`);
}
