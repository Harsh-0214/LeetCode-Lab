"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Bit from "@/components/learn/Bit";
import Player, { Shell } from "@/components/learn/Player";
import { unitById } from "@/lib/learn/curriculum";
import { unitStates, type Progress } from "@/lib/learn/progress";
import { bossHp, bossItems } from "@/lib/learn/session";
import { useProgress } from "@/lib/learn/store";

export default function LessonScreen(props: { unitId: string; step: number | "boss" }) {
  const p = useProgress();
  if (!p) return <Shell><div className="m-auto"><Bit mood="think" /></div></Shell>;
  return <Ready {...props} p={p} />;
}

function Ready({ unitId, step, p }: { unitId: string; step: number | "boss"; p: Progress }) {
  const router = useRouter();
  const u = unitById.get(unitId)!;
  const [round, setRound] = useState(0);
  // Decided once: finishing the lesson must not change the screen while it is open.
  const [blocked] = useState(() => p.results.length === 0 || (step !== "boss" && unitStates(p)[unitId] === "locked"));
  const [items, setItems] = useState(() => (step === "boss" ? bossItems(unitId) : u.lessons[step].items));
  const home = () => router.push("/");

  if (blocked) {
    const fresh = p.results.length === 0;
    return (
      <Shell>
        <div className="m-auto flex max-w-md flex-col items-center gap-5 px-6 text-center">
          <Bit mood="think" size={120} />
          <h1 className="text-3xl font-extrabold">{fresh ? "Take the placement test first" : `${u.title} is still locked`}</h1>
          <p className="text-muted">{fresh ? "It finds the right place for you to start." : "Finish the units before it, or beat its boss to jump straight here."}</p>
          <button onClick={() => router.push(fresh ? "/placement" : `/learn/${u.id}/boss`)} className="chunk w-full px-6 py-3">{fresh ? "Go to the test" : `Fight ${u.boss}`}</button>
          <button onClick={home} className="font-semibold text-muted hover:text-ink">Back to my path</button>
        </div>
      </Shell>
    );
  }
  return (
    <Player
      key={round}
      mode={step === "boss" ? "boss" : "lesson"}
      title={step === "boss" ? u.title : u.lessons[step].title}
      items={items} hue={u.section.hue} unit={u.id} lesson={step === "boss" ? undefined : step} bossName={u.boss} bossHp={bossHp(u.id)}
      onExit={home}
      onRetry={step === "boss" ? () => { setItems(bossItems(unitId)); setRound(round + 1); } : undefined}
      exitLabel="Back to my path"
    />
  );
}
