export default function LessonLoading() {
  return (
    <main
      aria-busy="true"
      className="min-h-screen bg-zinc-50 px-4 py-6 sm:px-6 sm:py-8"
    >
      <span className="sr-only">Loading lesson</span>
      <div className="mx-auto w-full max-w-7xl animate-pulse space-y-6">
        <div className="h-24 border-b border-zinc-200">
          <div className="h-4 w-32 rounded bg-zinc-200" />
          <div className="mt-5 h-7 max-w-lg rounded bg-zinc-300" />
        </div>
        <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-5">
            <div className="aspect-video rounded-md bg-zinc-300" />
            <div className="h-14 border-b border-zinc-200" />
          </div>
          <div className="h-96 rounded-md border border-zinc-200 bg-white" />
        </div>
      </div>
    </main>
  );
}
