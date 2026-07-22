import type { Metadata } from "next";
import Link from "next/link";

import { RegisterForm } from "@/app/(auth)/register/register-form";

export const metadata: Metadata = {
  title: "Register | KNUST Engineering Innovation Centre",
};

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-zinc-50 px-5 py-10 text-zinc-950">
      <div className="mx-auto flex w-full max-w-md flex-col gap-8">
        <Link href="/" className="text-sm font-semibold text-emerald-800">
          KNUST Engineering Innovation Centre
        </Link>

        <section className="rounded-md border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">
              Create your account
            </h1>
            <p className="text-sm leading-6 text-zinc-600">
              The first registered account is assigned admin access.
            </p>
          </div>
          <RegisterForm />
        </section>
      </div>
    </main>
  );
}
