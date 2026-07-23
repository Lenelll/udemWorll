export default function AdministratorsLoading() {
  return (
    <div
      aria-busy="true"
      className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]"
    >
      <span className="sr-only">Loading administrators</span>
      <div className="space-y-4">
        <div className="h-8 w-44 rounded bg-zinc-300" />
        <div className="h-36 rounded-md border border-zinc-200 bg-white" />
        <div className="h-36 rounded-md border border-zinc-200 bg-white" />
      </div>
      <div className="h-[42rem] rounded-md border border-zinc-200 bg-white" />
    </div>
  );
}
