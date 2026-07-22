export default function DashboardLoading() {
  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6"
    >
      <span className="sr-only">Loading dashboard</span>
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-8">
        <div className="h-20 border-b border-zinc-200">
          <div className="h-4 w-52 rounded bg-zinc-200" />
          <div className="mt-4 h-7 w-36 rounded bg-zinc-300" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-28 rounded-md border border-zinc-200 bg-white" />
          <div className="h-28 rounded-md border border-zinc-200 bg-white" />
        </div>
        <div className="space-y-4 border-t border-zinc-200 pt-8">
          <div className="h-6 w-40 rounded bg-zinc-300" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-56 rounded-md border border-zinc-200 bg-white" />
            <div className="h-56 rounded-md border border-zinc-200 bg-white" />
          </div>
        </div>
      </div>
    </main>
  );
}
