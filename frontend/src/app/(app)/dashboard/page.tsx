"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { api } from "@/lib/api";
import type { DashboardData } from "@/lib/types";

const shortDate = (d: string) =>
  new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short" });

function ChartCard({
  title, empty, children,
}: { title: string; empty: boolean; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {empty ? (
        <p className="py-8 text-center text-sm text-gray-500">No data yet</p>
      ) : (
        <div className="h-56">{children}</div>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api<DashboardData>("/dashboard"),
  });

  if (isLoading) return <p className="text-sm">Loading...</p>;
  if (isError || !data)
    return <p className="text-sm text-red-600">{(error as Error)?.message}</p>;

  const { totals } = data;

  // Always show Easy, Medium, Hard in order, even when a count is 0
  const difficultyData = (["EASY", "MEDIUM", "HARD"] as const).map((d) => ({
    name: d[0] + d.slice(1).toLowerCase(),
    count: data.byDifficulty.find((x) => x.difficulty === d)?.count ?? 0,
  }));

  const solvedData = data.solvedOverTime.map((r) => ({ ...r, label: shortDate(r.day) }));
  const revisionData = data.revisionsOverTime.map((r) => ({ ...r, label: shortDate(r.day) }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>

      <section>
        <p className="font-heading text-3xl tracking-tight">
          {totals.dueNow === 0
            ? "Nothing is due for revision today."
            : `${totals.dueNow} ${totals.dueNow === 1 ? "problem is" : "problems are"} due for revision.`}
        </p>
        {totals.dueNow > 0 && (
          <Link
            href="/revision"
            className="mt-4 inline-block rounded-md bg-accent px-4 py-2 text-sm text-white hover:opacity-90"
          >
            Start revising
          </Link>
        )}
        <p className="mt-4 text-muted">
          You have solved {totals.solved} of {totals.total} problems and logged{" "}
          {totals.totalRevisions} revisions. {totals.needsRevision} are flagged.
        </p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <ChartCard title="By difficulty" empty={totals.total === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={difficultyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top topics" empty={data.byTag.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.byTag} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={100} interval={0} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Solved, last 30 days" empty={solvedData.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={solvedData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Revisions, last 30 days" empty={revisionData.length === 0}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revisionData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold">By platform</h2>
        {data.byPlatform.length === 0 ? (
          <p className="text-sm text-gray-500">No data yet</p>
        ) : (
          <ul className="flex flex-wrap gap-2 text-sm">
            {data.byPlatform.map((p) => (
              <li key={p.platform} className="rounded bg-gray-100 px-2 py-1">
                {p.platform}: {p.count}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}