"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import type { ProblemList } from "@/lib/types";

const difficultyStyle: Record<string, string> = {
  EASY: "bg-green-100 text-green-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  HARD: "bg-red-100 text-red-800",
};

export default function ProblemsPage() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [solved, setSolved] = useState("");
  const [tag, setTag] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search);
  const debouncedTag = useDebounce(tag);

  // Only include filters that have a value
  const params = new URLSearchParams({ sort, page: String(page), limit: "2" });
  if (debouncedSearch) params.set("search", debouncedSearch);
  if (difficulty) params.set("difficulty", difficulty);
  if (solved) params.set("solved", solved);
  if (debouncedTag) params.set("tag", debouncedTag);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["problems", params.toString()],
    queryFn: () => api<ProblemList>(`/problems?${params.toString()}`),
    placeholderData: keepPreviousData,
  });

  // Changing any filter should send you back to page 1
  function onFilter(setter: (v: string) => void) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setter(e.target.value);
      setPage(1);
    };
  }

  const field = "rounded border border-gray-300 p-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">
          Problems {data && <span className="text-gray-500">({data.total})</span>}
        </h1>
        <Link href="/problems/new" className="rounded bg-black px-3 py-2 text-sm text-white">
          Add problem
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <input className={`${field} w-56`} placeholder="Search title..."
          value={search} onChange={onFilter(setSearch)} />
        <select className={field} value={difficulty} onChange={onFilter(setDifficulty)}>
          <option value="">All difficulties</option>
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
        <select className={field} value={solved} onChange={onFilter(setSolved)}>
          <option value="">Solved + unsolved</option>
          <option value="true">Solved</option>
          <option value="false">Unsolved</option>
        </select>
        <input className={`${field} w-36`} placeholder="Tag (e.g. DFS)"
          value={tag} onChange={onFilter(setTag)} />
        <select className={field} value={sort} onChange={onFilter(setSort)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A-Z</option>
          <option value="solvedAt">Recently solved</option>
        </select>
      </div>

      {isLoading && <p className="text-sm">Loading...</p>}
      {isError && <p className="text-sm text-red-600">{(error as Error).message}</p>}

      {data && data.problems.length === 0 && (
        <p className="rounded border border-dashed p-6 text-center text-sm text-gray-600">
          No problems found. Try changing the filters, or add one.
        </p>
      )}

      <ul className="divide-y rounded border">
        {data?.problems.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3">
            <span className={`rounded px-2 py-0.5 text-xs ${difficultyStyle[p.difficulty]}`}>
              {p.difficulty}
            </span>
            <div className="min-w-0 flex-1">
              <Link href={`/problems/${p.id}`} className="font-medium hover:underline">
                {p.title}
              </Link>
              <div className="mt-1 flex flex-wrap gap-1 text-xs text-gray-600">
                {p.platform && <span>{p.platform}</span>}
                {p.tags.map((t) => (
                  <span key={t} className="rounded bg-gray-100 px-1.5 py-0.5">{t}</span>
                ))}
              </div>
            </div>
            {p.needsRevision && (
              <span className="rounded bg-orange-100 px-2 py-0.5 text-xs text-orange-800">
                Revise
              </span>
            )}
            <span className="text-xs text-gray-600">{p.solved ? "Solved" : "Unsolved"}</span>
          </li>
        ))}
      </ul>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded border px-3 py-1 disabled:opacity-40">Previous</button>
          <span>Page {data.page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}
            className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
} 