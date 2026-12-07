"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error === "CMS_AUTH_NOT_CONFIGURED"
          ? "Administrator authentication is not configured yet."
          : "Unable to sign in with these credentials.");
        return;
      }
      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("The authentication service could not be reached. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top_left,#eee9fc,transparent_52%),#f7f6fc] px-5 py-12">
      <section className="w-full max-w-md rounded-[28px] border border-[#e9e6f2] bg-white p-8 shadow-[0_24px_80px_rgba(61,48,108,0.10)] sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8b78d9]">Marrige · Private workspace</p>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#292344]">Welcome back</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to manage your wedding website.</p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input required type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 outline-none transition focus:border-[#8b78d9] focus:ring-2 focus:ring-[#8b78d9]/20" />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input required type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 outline-none transition focus:border-[#8b78d9] focus:ring-2 focus:ring-[#8b78d9]/20" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-[#8b78d9] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#7965c8] disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Access is restricted to the configured administrator.</p>
      </section>
    </main>
  );
}
