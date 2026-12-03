export default function AdminLoading() {
  return <div className="mx-auto max-w-[1500px] animate-pulse space-y-6" aria-label="Loading dashboard" role="status">
    <div className="h-16 max-w-md rounded-xl bg-white"/>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map(item => <div key={item} className="h-32 rounded-xl border border-[#e9e6df] bg-white"/> )}</div>
    <div className="grid gap-5 xl:grid-cols-2"><div className="h-72 rounded-xl border border-[#e9e6df] bg-white"/><div className="h-72 rounded-xl border border-[#e9e6df] bg-white"/></div>
    <span className="sr-only">Loading your workspace…</span>
  </div>;
}
