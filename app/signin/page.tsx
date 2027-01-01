import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Bit from "@/components/learn/Bit";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in | LeetCode Lab" };

const ERRORS: Record<string, string> = {
  denied: "You cancelled on GitHub, so nothing was connected.",
  expired: "That sign-in took too long or was opened twice. Please try again.",
  setup: "Sign-in is not set up on this site yet. You can still learn without an account.",
  failed: "GitHub did not finish the sign-in. Please try again.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  if (await getSession()) redirect("/");
  const to = typeof next === "string" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 px-4 py-10 sm:py-16">
      <Bit mood={error ? "sad" : "happy"} size={96} />
      <div>
        <h1 className="text-balance text-4xl font-extrabold">Keep your progress</h1>
        <p className="mt-3 text-lg text-muted">Sign in with your own GitHub account. Your level, streak and solutions are yours, on every device you use.</p>
      </div>
      {error && <p role="alert" className="rounded-2xl border border-bad bg-bad/10 px-4 py-3">{ERRORS[error] ?? ERRORS.failed}</p>}
      {/* A plain link: this leaves the site. */}
      <a href={`/api/auth/login${to}`} className="chunk px-6 py-3.5 text-center text-lg">Sign in with GitHub</a>
      <section className="rounded-2xl border border-line bg-panel p-5">
        <h2 className="mb-3 font-bold">What we see</h2>
        <p className="text-[15px] text-muted">Your public GitHub name and picture, to know which account is yours. We cannot see or change your repos. Your progress and the solutions you save are kept on this site, under your account.</p>
      </section>
      <Link href="/" className="self-center font-semibold text-muted hover:text-ink">Carry on without an account</Link>
    </div>
  );
}
