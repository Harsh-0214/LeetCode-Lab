"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Ring } from "@/components/learn/bits";
import { dayOf, dueIds, liveStreak } from "@/lib/learn/progress";
import { today, useProgress } from "@/lib/learn/store";

const LINKS = [
  { href: "/", name: "Learn", also: ["/learn", "/placement", "/topics"], d: "M4 19V6l8-3 8 3v13l-8-3-8 3zM12 3v13" },
  { href: "/review", name: "Review", also: [], d: "M5 12a7 7 0 1 1 2 5M5 20v-4h4" },
  { href: "/practice", name: "Problems", also: ["/problems", "/chapters"], d: "M8 7l-5 5 5 5M16 7l5 5-5 5" },
  { href: "/interview", name: "Interview", also: [], d: "M4 5h16v11H11l-5 4v-4H4z" },
  { href: "/profile", name: "Profile", also: [], d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20a7.500 7.500 0 0 1 15 0" },
];

/** The five parts of the site: in the header on wide screens, at the bottom on phones. */
export default function Nav({ bottom = false }: { bottom?: boolean }) {
  const path = usePathname();
  const p = useProgress();
  const due = p ? dueIds(p, today()).length : 0;
  return (
    <nav aria-label="Main" className={bottom ? "fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden" : "hidden items-center gap-1 sm:flex"}>
      {LINKS.map((l) => {
        const on = path === l.href || l.also.some((a) => path.startsWith(a));
        return (
          <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined} className={`relative flex items-center font-semibold ${bottom ? "flex-col gap-0.5 py-2 text-xs" : "gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-panel2"} ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
            {bottom && <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={on ? "var(--blue)" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={l.d} /></svg>}
            {l.name}
            {l.name === "Review" && due > 0 && <span className={`rounded-full bg-mark px-1.5 text-[11px] font-bold leading-[18px] text-[#0c0d12] ${bottom ? "absolute left-1/2 top-1 ml-1.5" : ""}`} aria-label={`${due} due`}>{due > 99 ? "99+" : due}</span>}
            {on && !bottom && <span aria-hidden className="absolute inset-x-3 -bottom-[9px] h-0.5 rounded-full bg-blue" />}
          </Link>
        );
      })}
    </nav>
  );
}

/** Streak and today's goal, always in view. */
export function Hud() {
  const p = useProgress();
  if (!p || !p.results.length) return null;
  const t = today(), xp = dayOf(p, t).xp, streak = liveStreak(p, t), lit = p.streak.last === t;
  return (
    <Link href="/profile" className="flex items-center gap-3 rounded-lg px-2 py-1 text-sm font-bold tabular-nums hover:bg-panel2" aria-label={`${streak} day streak, ${xp} of ${p.goal} XP today`}>
      <span className={`flex items-center gap-1 ${lit ? "text-[#ff9f45]" : "text-muted"}`}><Flame lit={lit} />{streak}</span>
      <span className="flex items-center gap-1.5"><Ring value={xp / p.goal} size={24} hue="var(--ok)" />{xp}<span className="hidden text-muted md:inline">XP today</span></span>
    </Link>
  );
}
