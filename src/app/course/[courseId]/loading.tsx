export default function CourseLoading() {
  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6"
    >
      <span className="sr-only">Loading course</span>
      <div className="mx-auto w-full max-w-6xl animate-pulse space-y-8">
        <div className="space-y-4 border-b border-zinc-200 pb-6">
          <div className="h-4 w-48 rounded bg-zinc-200" />
          <div className="h-9 max-w-xl rounded bg-zinc-300" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-4">
            <div className="h-20 rounded bg-zinc-200" />
            <div className="h-40 rounded-md border border-zinc-200 bg-white" />
            <div className="h-40 rounded-md border border-zinc-200 bg-white" />
          </div>
          <div className="h-64 rounded-md border border-zinc-200 bg-white" />
        </div>
      </div>
    </main>
  );
}
