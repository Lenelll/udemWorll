export default function ProfileLoading() {
  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6"
    >
      <span className="sr-only">Loading profile</span>
      <div className="mx-auto w-full max-w-5xl animate-pulse space-y-8">
        <div className="h-20 border-b border-zinc-200">
          <div className="h-4 w-52 rounded bg-zinc-200" />
          <div className="mt-4 h-7 w-28 rounded bg-zinc-300" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div className="h-48 border-b border-zinc-200 lg:border-b-0 lg:border-r" />
          <div className="space-y-5">
            <div className="h-7 w-44 rounded bg-zinc-300" />
            <div className="h-11 rounded-md bg-zinc-200" />
            <div className="h-11 rounded-md bg-zinc-200" />
            <div className="h-11 rounded-md bg-zinc-200" />
          </div>
        </div>
      </div>
    </main>
  );
}
