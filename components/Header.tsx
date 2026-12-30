import Link from "next/link";
import { getSession } from "@/lib/session";

export default async function Header() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-panel/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
          <span
            aria-hidden
            className="grid size-7 grid-cols-2 grid-rows-2 gap-px border border-ink bg-ink [&>i]:bg-panel [&>i:nth-child(2)]:bg-mark"
          >
            <i /><i /><i /><i />
          </span>
          LeetCode Lab
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-muted hover:text-ink">Chapters</Link>
          {session ? (
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {session.avatar && <img src={session.avatar} alt="" className="size-6 border border-line" />}
              <span className="hidden text-muted sm:inline">{session.login}</span>
              <a href="/api/auth/logout" className="text-muted underline-offset-2 hover:text-ink hover:underline">Sign out</a>
            </div>
          ) : (
            <a href="/api/auth/login" className="border border-ink bg-ink px-3 py-1.5 font-medium text-paper hover:bg-blue hover:border-blue">
              Sign in with GitHub
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
