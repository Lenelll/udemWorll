"use client";

import { useActionState } from "react";

import { SubmitButton } from "@/components/submit-button";
import { GENDER_OPTIONS } from "@/lib/profile";
import {
  createAdministrator,
  type CreateAdministratorState,
} from "@/server/actions/admin-users";

const initialState: CreateAdministratorState = {
  values: {
    name: "",
    email: "",
    phone: "",
    gender: "",
    birthDate: "",
  },
};

const inputClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20";

export function AdministratorForm() {
  const [state, formAction] = useActionState<CreateAdministratorState, FormData>(
    createAdministrator,
    initialState,
  );

  return (
    <form
      key={state.submissionId ?? "initial"}
      action={formAction}
      className="space-y-5 rounded-md border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <div>
        <h2 className="text-base font-semibold text-zinc-950">
          Add administrator
        </h2>
        <p className="mt-1 text-sm leading-6 text-zinc-600">
          Create a credential account with administrative access.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-800" htmlFor="name">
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
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-800" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values.email}
          required
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-800" htmlFor="phone">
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
          className={inputClass}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="gender"
          >
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            autoComplete="sex"
            defaultValue={state.values.gender}
            required
            className={inputClass}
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
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-zinc-200 pt-5">
        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="password"
          >
            Initial password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            className={inputClass}
          />
          <p className="text-xs text-zinc-500">12 to 128 characters</p>
        </div>

        <div className="space-y-2">
          <label
            className="block text-sm font-medium text-zinc-800"
            htmlFor="confirmPassword"
          >
            Confirm initial password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
            required
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-2 border-t border-zinc-200 pt-5">
        <label
          className="block text-sm font-medium text-zinc-800"
          htmlFor="currentPassword"
        >
          Your current password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>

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

      <SubmitButton pendingLabel="Creating administrator..." className="inline-flex h-11 w-full items-center justify-center rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60">
        Create administrator
      </SubmitButton>
    </form>
  );
}
