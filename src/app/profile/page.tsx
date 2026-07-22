import { Role } from "@prisma/client";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProfileForm } from "@/app/profile/profile-form";
import { requireUser } from "@/lib/auth";
import {
  calculateAge,
  formatDateInputValue,
} from "@/lib/profile";
import { getUserProfile } from "@/server/db/users";

export const dynamic = "force-dynamic";

function formatRole(role: Role) {
  return role.charAt(0) + role.slice(1).toLowerCase();
}

export default async function ProfilePage() {
  const user = await requireUser("/profile");
  const profile = await getUserProfile(user.id);

  if (!profile) {
    notFound();
  }

  const age = profile.birthDate ? calculateAge(profile.birthDate) : null;
  const initialValues = {
    name: profile.name ?? "",
    email: profile.email,
    phone: profile.phone ?? "",
    gender: profile.gender ?? "",
    birthDate: formatDateInputValue(profile.birthDate),
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-950 sm:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-semibold text-emerald-800">
              KNUST Engineering Innovation Centre
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-normal">
              Profile
            </h1>
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold">
            {profile.role === Role.ADMIN ? (
              <Link
                href="/admin"
                className="text-emerald-800 transition hover:text-emerald-950"
              >
                Admin
              </Link>
            ) : null}
            <Link
              href="/dashboard"
              className="text-zinc-600 transition hover:text-zinc-950"
            >
              Dashboard
            </Link>
          </nav>
        </header>

        <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="border-b border-zinc-200 pb-7 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-7">
            <h2 className="text-base font-semibold">Account</h2>
            <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-6 text-sm lg:grid-cols-1">
              <div>
                <dt className="font-medium text-zinc-500">Age</dt>
                <dd className="mt-1 text-base font-semibold text-zinc-950">
                  {age ?? "Not set"}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-zinc-500">Role</dt>
                <dd className="mt-1 text-base font-semibold text-zinc-950">
                  {formatRole(profile.role)}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-zinc-500">Member since</dt>
                <dd className="mt-1 font-semibold text-zinc-950">
                  {new Intl.DateTimeFormat("en-GB", {
                    dateStyle: "medium",
                  }).format(profile.createdAt)}
                </dd>
              </div>
            </dl>
          </aside>

          <section className="min-w-0">
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-normal">
                Personal details
              </h2>
            </div>
            <ProfileForm initialValues={initialValues} />
          </section>
        </div>
      </div>
    </main>
  );
}
