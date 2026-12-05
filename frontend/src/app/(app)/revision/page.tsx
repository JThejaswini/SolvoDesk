"use client";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import RevisionLogger from "@/components/RevisionLogger";
import type { Problem, ProblemList } from "@/lib/types";


function fmt(d: string | null) {
  return d ? new Date(d).toLocaleDateString() : "never";
}

export default function RevisionPage() {
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["due"],
    queryFn: () => api<{ problems: Problem[] }>("/problems/due"),
  });

  const { data: flagged } = useQuery({
    queryKey: ["problems", "flagged"],
    queryFn: () => api<ProblemList>("/problems?needsRevision=true&limit=100"),
  });

  const dueIds = new Set(data?.problems.map((p) => p.id));
  const upcoming = flagged?.problems.filter((p) => !dueIds.has(p.id)) ?? [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">
        Due for revision {data && <span className="text-gray-500">({data.problems.length})</span>}
      </h1>

      {isLoading && <p className="text-sm">Loading...</p>}
      {isError && <p className="text-sm text-red-600">{(error as Error).message}</p>}

      {data && data.problems.length === 0 && (
        <p className="rounded border border-dashed p-6 text-center text-sm text-muted">
          Nothing due. Flag a problem with "Needs revision" or log a revision to schedule one.
        </p>
      )}

      <ul className="space-y-3">
        {data?.problems.map((p) => (
          <li key={p.id} className="rounded-md border border-line bg-surface p-3">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <Link href={`/problems/${p.id}`} className="font-medium hover:underline">
                  {p.title}
                </Link>
                <p className="mt-1 text-xs text-muted">
                  {p.difficulty} · revised {p.revisionCount} time(s) · last: {fmt(p.lastRevisedAt)} · due: {fmt(p.nextReviewAt)}
                </p>
              </div>
              <button
                onClick={() => setOpenId(openId === p.id ? null : p.id)}
                className="rounded border px-3 py-1 text-sm"
              >
                {openId === p.id ? "Close" : "Revise"}
              </button>
            </div>
            {openId === p.id && (
              <div className="mt-3">
                <RevisionLogger problemId={p.id} onDone={() => setOpenId(null)} />
              </div>
            )}
          </li>
        ))}
      </ul>
      {upcoming.length > 0 && (
        <section className="space-y-2 pt-4">
          <h2 className="font-semibold">
            Flagged, scheduled for later <span className="text-gray-500">({upcoming.length})</span>
          </h2>
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white shadow-sm text-sm">
            {upcoming.map((p) => (
              <li key={p.id} className="flex items-center gap-3 p-2">
                <Link href={`/problems/${p.id}`} className="flex-1 hover:underline">
                  {p.title}
                </Link>
                <span className="text-xs text-muted">due: {fmt(p.nextReviewAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}