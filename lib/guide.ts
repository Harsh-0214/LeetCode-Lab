import raw from "@/data/guide.json";
import { TOPIC_CHAPTERS } from "@/data/topics";

export type Difficulty = "Easy" | "Medium" | "Hard";

export type Problem = {
  number: number;
  title: string;
  difficulty: Difficulty;
  hint: string;
  premium: boolean;
};

export type Chapter = {
  chapter: number;
  id: string;
  name: string;
  core: boolean;
  group: string;
  analogy: string;
  words: { term: string; meaning: string }[];
  signals: string[];
  idea: string;
  templates: { title: string; code: string }[];
  complexity: string[];
  mistakes: string[];
  newConcepts: { name: string; explanation: string; example: string }[];
  programmingSkill: { title: string; lesson: string; tryThis: string } | null;
  readyWhen: string[];
  problems: Problem[];
};

export const chapters = [...(raw as { chapters: Chapter[] }).chapters, ...TOPIC_CHAPTERS];

export type ProblemWithChapter = Problem & {
  chapterId: string;
  chapterName: string;
  chapterNumber: number;
};

export const allProblems: ProblemWithChapter[] = chapters.flatMap((c) =>
  c.problems.map((p) => ({
    ...p,
    chapterId: c.id,
    chapterName: c.name,
    chapterNumber: c.chapter,
  })),
);

export const problemByNumber = new Map(allProblems.map((p) => [p.number, p]));

export const chapterById = new Map(chapters.map((c) => [c.id, c]));

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Where a solution lives in the GitHub repo, e.g. 01-arrays-and-hashing/0001-two-sum.py */
export function repoPath(p: ProblemWithChapter) {
  const folder = `${String(p.chapterNumber).padStart(2, "0")}-${slugify(p.chapterName)}`;
  const file = `${String(p.number).padStart(4, "0")}-${slugify(p.title)}.py`;
  return `${folder}/${file}`;
}

/** Direct link to the problem page on LeetCode, e.g. https://leetcode.com/problems/two-sum/ */
export const leetcodeLink = (title: string) => `https://leetcode.com/problems/${slugify(title.replace(/['’()]/g, ""))}/`;

const HUES = ["#ff7a85", "#ffa94d", "#ffd43b", "#8ce99a", "#5eead4", "#66d9e8", "#74c0fc", "#91a7ff", "#b197fc", "#e599f7", "#faa2c1", "#ffc078", "#c0eb75", "#96f2d7"];
/** Accent color for a chapter (1-based). */
export const chapterColor = (n: number) => HUES[(n - 1) % HUES.length];
