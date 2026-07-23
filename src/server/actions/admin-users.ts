"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { assertAdmin } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  readProfileFormData,
  type ProfileValues,
} from "@/lib/profile";
import {
  createAdministrator as createAdministratorRecord,
  findUserCredentialsById,
} from "@/server/db/users";

const EMPTY_VALUES: ProfileValues = {
  name: "",
  email: "",
  phone: "",
  gender: "",
  birthDate: "",
};

export type CreateAdministratorState = {
  error?: string;
  message?: string;
  values: ProfileValues;
  submissionId?: number;
};

function readPassword(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

export async function createAdministrator(
  _previousState: CreateAdministratorState,
  formData: FormData,
): Promise<CreateAdministratorState> {
  const actingAdmin = await assertAdmin();
  const profile = readProfileFormData(formData);
  const submissionId = Date.now();

  if (!profile.data) {
    return {
      error: profile.error,
      values: profile.values,
      submissionId,
    };
  }

  const password = readPassword(formData, "password");
  const confirmPassword = readPassword(formData, "confirmPassword");

  if (password.length < 12 || password.length > 128) {
    return {
      error: "Use 12 to 128 characters for the new administrator's password.",
      values: profile.values,
      submissionId,
    };
  }

  if (password !== confirmPassword) {
    return {
      error: "The new administrator passwords do not match.",
      values: profile.values,
      submissionId,
    };
  }

  const credentials = await findUserCredentialsById(actingAdmin.id);
  const currentPassword = readPassword(formData, "currentPassword");

  if (
    !credentials ||
    !verifyPassword(currentPassword, credentials.password)
  ) {
    return {
      error: "Enter your current password to create an administrator.",
      values: profile.values,
      submissionId,
    };
  }

  try {
    const administrator = await createAdministratorRecord({
      ...profile.data,
      passwordHash: hashPassword(password),
    });

    revalidatePath("/admin/admins");

    return {
      message: `${administrator.name ?? administrator.email} can now sign in as an administrator.`,
      values: EMPTY_VALUES,
      submissionId,
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        error: "An account with that email already exists.",
        values: profile.values,
        submissionId,
      };
    }

    throw error;
  }
}
