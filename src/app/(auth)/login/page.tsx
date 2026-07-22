import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/app/(auth)/login/login-form";

export const metadata: Metadata = {
  title: "Sign In | KNUST Engineering Innovation Centre",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readSearchValue(
  value: string | string[] | undefined,
  fallback = "",
) {
  if (Array.isArray(value)) {
    return value[0] ?? fallback;
  }

  return value ?? fallback;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const callbackUrl = readSearchValue(params.callbackUrl, "/dashboard");
  const initialEmail = readSearchValue(params.email);

  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-10 text-zinc-950">
      <div className="mx-auto flex w-full max-w-md flex-col gap-8">
        <Link href="/" className="text-sm font-semibold text-emerald-800">
          KNUST Engineering Innovation Centre
        </Link>

        <section className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">
              Sign in
            </h1>
            <p className="text-sm leading-6 text-zinc-600">
              Access your learning dashboard.
            </p>
          </div>
          <LoginForm
            callbackUrl={callbackUrl}
            initialEmail={initialEmail}
            registered={readSearchValue(params.registered) === "1"}
            emailUpdated={readSearchValue(params.emailUpdated) === "1"}
          />
        </section>
      </div>
    </main>
  );
}
