import Link from "next/link";

import { SignOutButton } from "@/components/sign-out-button";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireAdmin();

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/admin" className="text-sm font-semibold text-emerald-800">
              KNUST Engineering Innovation Centre
            </Link>
            <p className="mt-1 text-xs font-medium uppercase tracking-normal text-zinc-500">
              Admin
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link className="text-zinc-700 transition hover:text-zinc-950" href="/dashboard">
              Dashboard
            </Link>
            <Link className="text-zinc-700 transition hover:text-zinc-950" href="/admin">
              Courses
            </Link>
            <Link
              className="text-zinc-700 transition hover:text-zinc-950"
              href="/admin/admins"
            >
              Administrators
            </Link>
            <Link
              className="text-zinc-700 transition hover:text-zinc-950"
              href="/profile"
            >
              Profile
            </Link>
            <SignOutButton className="text-zinc-700 transition hover:text-zinc-950" />
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 py-8">
        <div className="mb-6 flex flex-col gap-1">
          <p className="text-sm text-zinc-600">{user.email}</p>
        </div>
        {children}
      </main>
    </div>
  );
}
