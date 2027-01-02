import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InterviewQuestion from "@/components/learn/InterviewQuestion";
import { questionById } from "@/data/interview";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: `${questionById.get((await params).id)?.q ?? "Interview"} | LeetCode Lab` };
}

export default async function Page({ params }: Params) {
  const { id } = await params;
  if (!questionById.has(id)) notFound();
  return <InterviewQuestion key={id} id={id} />;
}
