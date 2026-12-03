"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center text-center">
    <div className="grid h-12 w-12 place-items-center rounded-full bg-[#f7eee8] text-[#a56b4e]">!</div>
    <h2 className="mt-5 text-xl font-semibold tracking-tight text-[#17263b]">This page couldn’t load</h2>
    <p className="mt-2 text-sm leading-6 text-[#858991]">Something went wrong while loading this workspace. Your saved website content has not been changed.</p>
    <button onClick={() => reset()} className="mt-6 rounded-lg bg-[#17263b] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#263b58]">Try again</button>
  </div>;
}
