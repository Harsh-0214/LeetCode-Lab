"use client";

import { useEffect, useState } from "react";
import { own } from "@/lib/account";

export default function ReadyChecklist({ chapterId, items }: { chapterId: string; items: string[] }) {
  const key = `ll:ready:${chapterId}`;
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(own(key)) ?? "null");
      if (Array.isArray(saved) && saved.length === items.length) setChecked(saved);
    } catch {
      /* ignore */
    }
  }, [key, items.length]);

  const toggle = (i: number) => {
    const next = checked.map((c, j) => (j === i ? !c : c));
    setChecked(next);
    try {
      localStorage.setItem(own(key), JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  const count = checked.filter(Boolean).length;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Tick a box only if you could do it without looking. Be honest, since this is for you.</p>
      {items.map((t, i) => (
        <label key={t} className="flex cursor-pointer items-start gap-3 rounded-lg bg-panel2 p-3 text-sm">
          <input type="checkbox" checked={checked[i]} onChange={() => toggle(i)} className="mt-0.5 size-4 accent-[var(--hue)]" />
          <span className={checked[i] ? "text-muted line-through" : ""}>{t}</span>
        </label>
      ))}
      <p className={`text-sm font-semibold ${count === items.length ? "text-ok" : "text-muted"}`}>
        {count === items.length ? "You are ready. Start the practice problems on the right." : `${count} of ${items.length} ticked. Reread the sections above for the rest, then try again.`}
      </p>
    </div>
  );
}
