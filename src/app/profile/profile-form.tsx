"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { useActionState, useEffect, useRef, useState } from "react";

import { SubmitButton } from "@/components/submit-button";
import {
  GENDER_OPTIONS,
  type ProfileValues,
} from "@/lib/profile";
import {
  updateProfile,
  type ProfileState,
} from "@/server/actions/profile";

type ProfileFormProps = {
  initialValues: ProfileValues;
};

export function ProfileForm({ initialValues }: ProfileFormProps) {
  const router = useRouter();
  const handledSubmission = useRef<number | undefined>(undefined);
  const [email, setEmail] = useState(initialValues.email);
  const [state, formAction] = useActionState<ProfileState, FormData>(
    updateProfile,
    { values: initialValues },
  );
  const emailChanged =
    email.trim().toLowerCase() !== initialValues.email.toLowerCase();

  useEffect(() => {
    if (
      !state.message ||
      !state.submissionId ||
      handledSubmission.current === state.submissionId
    ) {
      return;
    }

    handledSubmission.current = state.submissionId;

    if (state.emailChanged) {
      const callbackUrl = `/login?emailUpdated=1&email=${encodeURIComponent(
        state.values.email,
      )}`;
      void signOut({ callbackUrl });
      return;
    }

    router.refresh();
  }, [router, state]);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="name"
          >
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            defaultValue={state.values.name}
            minLength={2}
            maxLength={100}
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="email"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="phone"
          >
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={state.values.phone}
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>

        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="gender"
          >
            Gender
          </label>
          <select
            key={state.values.gender || "unselected"}
            id="gender"
            name="gender"
            autoComplete="sex"
            defaultValue={state.values.gender}
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="" disabled>
              Select
            </option>
            {GENDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="birthDate"
          >
            Birthdate
          </label>
          <input
            id="birthDate"
            name="birthDate"
            type="date"
            autoComplete="bday"
            defaultValue={state.values.birthDate}
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>
      </div>

      {emailChanged ? (
        <div className="space-y-2 border-t border-zinc-200 pt-5">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="currentPassword"
          >
            Current password
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </div>
      ) : null}

      {state.error ? (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {state.error}
        </p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center px-3 text-sm font-semibold text-zinc-600 transition hover:text-zinc-950"
        >
          Cancel
        </Link>
        <SubmitButton pendingLabel="Saving profile...">
          Save changes
        </SubmitButton>
      </div>
    </form>
  );
}
