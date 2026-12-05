"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

const levels = [
  { value: 1, label: "Blank", hint: "back in 1 day" },
  { value: 2, label: "Shaky", hint: "3 days" },
  { value: 3, label: "Okay", hint: "7 days" },
  { value: 4, label: "Good", hint: "14 days" },
  { value: 5, label: "Easy", hint: "30 days" },
];

export default function RevisionLogger({
  problemId,
  onDone,
}: {
  problemId: string;
  onDone?: () => void;
}) {
  const queryClient = useQueryClient();
  const [confidence, setConfidence] = useState(0);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const log = useMutation({
    mutationFn: () =>
      api(`/problems/${problemId}/revisions`, {
        method: "POST",
        body: JSON.stringify({
          confidence,
          ...(notes.trim() && { notes: notes.trim() }),
        }),
      }),
    onSuccess: () => {
      // Everything that shows revision data must refetch
      queryClient.invalidateQueries({ queryKey: ["due"] });
      queryClient.invalidateQueries({ queryKey: ["problems"] });
      queryClient.invalidateQueries({ queryKey: ["problem", problemId] });
      queryClient.invalidateQueries({ queryKey: ["revisions", problemId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setConfidence(0);
      setNotes("");
      onDone?.();
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="space-y-3 rounded border bg-gray-50 p-3">
      <p className="text-sm font-medium">How confident did you feel?</p>
      <div className="flex flex-wrap gap-2">
        {levels.map((l) => (
          <button
            key={l.value}
            type="button"
            onClick={() => setConfidence(l.value)}
            className={`rounded border px-3 py-1 text-sm ${confidence === l.value ? "bg-accent hover:opacity-90 text-white" : "bg-white"
              }`}
          >
            {l.value} · {l.label}
            <span className="block text-xs opacity-70">{l.hint}</span>
          </button>
        ))}
      </div>
      <input
        className="w-full rounded border border-gray-300 p-2 text-sm"
        placeholder="Optional note (what tripped you up?)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="button"
        disabled={confidence === 0 || log.isPending}
        onClick={() => { setError(""); log.mutate(); }}
        className="rounded bg-accent hover:opacity-90 px-3 py-2 text-sm text-white disabled:opacity-50"
      >
        {log.isPending ? "Saving..." : "Log revision"}
      </button>
    </div>
  );
}