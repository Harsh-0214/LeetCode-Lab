import { leetcodeLink, type ProblemWithChapter } from "./guide";

/** Builds the .py file saved to GitHub. The student's code is kept exactly as written. */
export function buildSolutionFile(p: ProblemWithChapter, code: string, today: string) {
  const header = [
    `# LeetCode ${p.number}. ${p.title} (${p.difficulty})`,
    `# Pattern: ${p.chapterName}`,
    `# Link: ${leetcodeLink(p.title)}`,
    `# Saved: ${today}`,
    "",
    "",
  ].join("\n");
  const body = code.replace(/\r\n/g, "\n").replace(/\s+$/, "");
  return header + body + "\n";
}
