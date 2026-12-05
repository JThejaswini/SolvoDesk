"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import ProblemForm from "@/components/ProblemForm";
import type { Problem } from "@/lib/types";
import RevisionLogger from "@/components/RevisionLogger";
import type { Revision } from "@/lib/types";

function Meter({ value }: { value: number }) {
  return (
    <span className="inline-flex items-end gap-0.5" aria-label={`Confidence ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-3.5 w-1.5 rounded-sm ${i <= value ? "bg-accent" : "bg-line"}`} />
      ))}
    </span>
  );
}

export default function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");

  const { data: problem, isLoading, isError } = useQuery({
    queryKey: ["problem", id],
    queryFn: () => api<{ problem: Problem }>(`/problems/${id}`).then((r) => r.problem),
  });

  const { data: revisions } = useQuery({
    queryKey: ["revisions", id],
    queryFn: () => api<{ revisions: Revision[] }>(`/problems/${id}/revisions`).then((r) => r.revisions),
  });

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["problems"] });
    queryClient.invalidateQueries({ queryKey: ["problem", id] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }

  const update = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      api(`/problems/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
    onSuccess: () => { refresh(); router.push("/problems"); },
    onError: (e: Error) => setError(e.message),
  });

  const remove = useMutation({
    mutationFn: () => api(`/problems/${id}`, { method: "DELETE" }),
    onSuccess: () => { refresh(); router.push("/problems"); },
    onError: (e: Error) => setError(e.message),
  });

  if (isLoading) return <p className="text-sm">Loading...</p>;
  if (isError || !problem) return <p className="text-sm text-red-600">Problem not found.</p>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Edit problem</h1>
        <button
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-700"
          onClick={() => {
            if (confirm("Delete this problem permanently?")) remove.mutate();
          }}
        >
          Delete
        </button>
      </div>
      <ProblemForm
        initial={problem}
        submitLabel="Save changes"
        loading={update.isPending}
        error={error}
        onSubmit={(payload) => { setError(""); update.mutate(payload); }}
      />
      <section className="max-w-xl space-y-3 border-t pt-6">
        <h2 className="font-semibold">Revision</h2>
        <RevisionLogger problemId={id} />
        {revisions && revisions.length > 0 && (
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white shadow-sm text-sm">
            {revisions.map((r) => (
              <li key={r.id} className="flex gap-3 p-2">
                <span className="w-24 text-muted">{new Date(r.revisedAt).toLocaleDateString()}</span>
                <span className="w-20"><Meter value={r.confidence} /></span>
                <span className="text-gray-700">{r.notes}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}