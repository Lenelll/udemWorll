"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { hashPassword } from "@/lib/password";
import {
  readProfileFormData,
  type ProfileValues,
} from "@/lib/profile";
import { createRegisteredUser } from "@/server/db/users";

export type RegisterState = {
  error?: string;
  values?: ProfileValues;
};

function readRequiredString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value.trim() : "";
}

export async function registerUser(
  _previousState: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const profile = readProfileFormData(formData);
  const password = readRequiredString(formData, "password");

  if (!profile.data) {
    return { error: profile.error, values: profile.values };
  }

  if (password.length < 8) {
    return {
      error: "Use at least 8 characters for the password.",
      values: profile.values,
    };
  }

  try {
    await createRegisteredUser({
      ...profile.data,
      passwordHash: hashPassword(password),
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        error: "An account with that email already exists.",
        values: profile.values,
      };
    }

    throw error;
  }

  redirect(
    `/login?registered=1&email=${encodeURIComponent(profile.data.email)}`,
  );
}
