"use client";

import { signOut } from "next-auth/react";
import { useId, useRef, useState } from "react";

type SignOutButtonProps = {
  className?: string;
};

export function SignOutButton({ className }: SignOutButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  function openDialog() {
    setError("");
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (!isPending) {
      dialogRef.current?.close();
    }
  }

  async function confirmSignOut() {
    setError("");
    setIsPending(true);

    try {
      await signOut({ callbackUrl: "/" });
    } catch {
      setError("Sign out could not be completed. Try again.");
      setIsPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={openDialog}
        className={className}
      >
        Sign out
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          if (isPending) {
            event.preventDefault();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeDialog();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-md border border-zinc-200 bg-white p-0 text-zinc-950 shadow-xl backdrop:bg-zinc-950/50"
      >
        <div className="p-5">
          <h2 id={titleId} className="text-lg font-semibold">
            Sign out of your account?
          </h2>
          <p id={descriptionId} className="mt-2 text-sm leading-6 text-zinc-600">
            You will need to sign in again to access your dashboard.
          </p>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              disabled={isPending}
              onClick={closeDialog}
              className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:border-zinc-500 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={confirmSignOut}
              className="inline-flex h-11 items-center justify-center rounded-md bg-red-700 px-4 text-sm font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
