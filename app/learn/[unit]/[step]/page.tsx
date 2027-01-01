import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LessonScreen from "@/components/learn/LessonScreen";
import { unitById } from "@/lib/learn/curriculum";

type Params = { params: Promise<{ unit: string; step: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const u = unitById.get((await params).unit);
  return { title: `${u?.title ?? "Lesson"} | LeetCode Lab` };
}

/** /learn/vars/1 is the first lesson of a unit, and /learn/vars/boss is its boss. */
export default async function Page({ params }: Params) {
  const { unit, step } = await params;
  const u = unitById.get(unit);
  const n = Number(step);
  if (!u || !(step === "boss" || (Number.isInteger(n) && n >= 1 && n <= u.lessons.length))) notFound();
  return <LessonScreen key={`${unit}/${step}`} unitId={unit} step={step === "boss" ? "boss" : n - 1} />;
}
