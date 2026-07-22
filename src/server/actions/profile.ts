"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import {
  formatDateInputValue,
  readProfileFormData,
  type ProfileValues,
} from "@/lib/profile";
import {
  findUserCredentialsById,
  updateUserProfile as updateUserProfileRecord,
} from "@/server/db/users";

export type ProfileState = {
  error?: string;
  message?: string;
  values: ProfileValues;
  emailChanged?: boolean;
  submissionId?: number;
};

function readCurrentPassword(formData: FormData) {
  const value = formData.get("currentPassword");

  return typeof value === "string" ? value : "";
}

export async function updateProfile(
  _previousState: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=%2Fprofile");
  }

  const profile = readProfileFormData(formData);
  const submissionId = Date.now();

  if (!profile.data) {
    return {
      error: profile.error,
      values: profile.values,
      submissionId,
    };
  }

  const credentials = await findUserCredentialsById(user.id);

  if (!credentials) {
    redirect("/login?callbackUrl=%2Fprofile");
  }

  const emailChanged = profile.data.email !== credentials.email;

  if (
    emailChanged &&
    !verifyPassword(readCurrentPassword(formData), credentials.password)
  ) {
    return {
      error: "Enter your current password to change your email.",
      values: profile.values,
      submissionId,
    };
  }

  try {
    const updatedProfile = await updateUserProfileRecord({
      userId: user.id,
      ...profile.data,
    });
    const values = {
      name: updatedProfile.name ?? "",
      email: updatedProfile.email,
      phone: updatedProfile.phone ?? "",
      gender: updatedProfile.gender ?? "",
      birthDate: formatDateInputValue(updatedProfile.birthDate),
    };

    revalidatePath("/profile");
    revalidatePath("/dashboard");

    return {
      message: emailChanged
        ? "Email updated. Signing you out..."
        : "Profile updated.",
      values,
      emailChanged,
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
