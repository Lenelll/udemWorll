import { requireAdmin } from "@/lib/auth";
import { calculateAge, GENDER_OPTIONS } from "@/lib/profile";
import { listAdministrators } from "@/server/db/users";

import { AdministratorForm } from "./administrator-form";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatGender(value: string | null) {
  return (
    GENDER_OPTIONS.find((option) => option.value === value)?.label ??
    "Not provided"
  );
}

export default async function AdministratorsPage() {
  const [currentAdmin, administrators] = await Promise.all([
    requireAdmin(),
    listAdministrators(),
  ]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section className="min-w-0 space-y-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">
            Administrators
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            {administrators.length}{" "}
            {administrators.length === 1
              ? "administrator account"
              : "administrator accounts"}
          </p>
        </div>

        <div className="grid gap-3">
          {administrators.map((administrator) => (
            <article
              key={administrator.id}
              className="rounded-md border border-zinc-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <h2 className="break-words text-base font-semibold text-zinc-950">
                    {administrator.name ?? "Unnamed administrator"}
                  </h2>
                  <p className="mt-1 break-all text-sm text-zinc-600">
                    {administrator.email}
                  </p>
                </div>
                {administrator.id === currentAdmin.id ? (
                  <span className="inline-flex w-fit rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">
                    Current account
                  </span>
                ) : null}
              </div>

              <dl className="mt-4 grid gap-x-5 gap-y-3 border-t border-zinc-100 pt-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                <div>
                  <dt className="font-medium text-zinc-500">Phone</dt>
                  <dd className="mt-1 break-words text-zinc-800">
                    {administrator.phone ?? "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-500">Gender</dt>
                  <dd className="mt-1 text-zinc-800">
                    {formatGender(administrator.gender)}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-500">Age</dt>
                  <dd className="mt-1 text-zinc-800">
                    {administrator.birthDate
                      ? calculateAge(administrator.birthDate)
                      : "Not provided"}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-500">Added</dt>
                  <dd className="mt-1 text-zinc-800">
                    {dateFormatter.format(administrator.createdAt)}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <AdministratorForm />
      </aside>
    </div>
  );
}
