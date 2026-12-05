"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useDebounce } from "@/hooks/useDebounce";
import type { ProblemList } from "@/lib/types";
import Difficulty from "@/components/Difficulty";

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
        <h1 className="text-2xl font-semibold tracking-tight">
          Problems {data && <span className="text-gray-500">({data.total})</span>}
        </h1>
        <Link href="/problems/new" className="rounded bg-accent hover:opacity-90 px-3 py-2 text-sm text-white">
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
        <div className="rounded-lg border border-dashed border-violet-200 bg-white p-8 text-center">
          <p className="text-sm text-muted">No problems match. Change the filters, or add one.</p>
          <Link href="/problems/new"
            className="mt-3 inline-block rounded-md bg-violet-600 px-3 py-2 text-sm text-white hover:bg-violet-700">
            Add a problem
          </Link>
        </div>
      )}

      <ul className="divide-y divide-line border-y border-line">
        {data?.problems.map((p) => (
          <li key={p.id} className="flex items-baseline gap-4 py-3">
            <div className="w-20 shrink-0">
              <Difficulty value={p.difficulty} />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/problems/${p.id}`} className="font-medium hover:text-accent">
                {p.title}
              </Link>
              <p className="mt-0.5 truncate text-sm text-muted">
                {[p.platform, p.tags.join(", ")].filter(Boolean).join(" · ")}
              </p>
            </div>
            {p.needsRevision && (
              <span className="rounded bg-accent-soft px-2 py-0.5 text-xs text-accent-ink">
                Revise
              </span>
            )}
            <span className="w-20 text-right text-sm text-muted">
              {p.solved ? "Solved" : "Not solved"}
            </span>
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