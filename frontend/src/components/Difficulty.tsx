import type { Difficulty as D } from "@/lib/types";

const dot: Record<D, string> = {
  EASY: "bg-[#3a9d8f]",
  MEDIUM: "bg-[#c98a1b]",
  HARD: "bg-[#c2465f]",
};
const word: Record<D, string> = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" };

export default function Difficulty({ value }: { value: D }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <span className={`h-2 w-2 rounded-full ${dot[value]}`} />
      {word[value]}
    </span>
  );
}