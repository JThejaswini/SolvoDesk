"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import ProblemForm, { FormInitial } from "@/components/ProblemForm";

type Preview = {
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | null;
  platform: string | null;
  tags: string[];
  solved: boolean;
  needsRevision: boolean;
  notes: string | null;
};

export default function NewProblemPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<FormInitial | null>(null);
  const [previewKey, setPreviewKey] = useState(0);
  const [aiError, setAiError] = useState("");
  const [error, setError] = useState("");

  const parse = useMutation({
    mutationFn: () =>
      api<{ preview: Preview }>("/ai/parse-problem", {
        method: "POST",
        body: JSON.stringify({ text }),
      }),
    onSuccess: ({ preview }) => {
      setAiError("");
      // The form expects "" for unknown values, not null
      setPreview({ ...preview, difficulty: preview.difficulty ?? "" });
      setPreviewKey((k) => k + 1); // forces the form to reload with new values
    },
    onError: (e: Error) => setAiError(e.message),
  });

  const create = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      api("/problems", { method: "POST", body: JSON.stringify(payload) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["problems"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      router.push("/problems");
    },
    onError: (e: Error) => setError(e.message),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Add problem</h1>

      <div className="max-w-xl space-y-2 rounded border bg-gray-50 p-4">
        <label className="block text-sm font-medium">Describe it in a sentence</label>
        <textarea
          className="w-full rounded border border-gray-300 p-2 text-sm"
          rows={3}
          maxLength={1000}
          placeholder="I solved Number of Islands on LeetCode. It was medium and I used DFS. I struggled with marking visited cells."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        {aiError && <p className="text-sm text-red-600">{aiError}</p>}
        <button
          type="button"
          disabled={parse.isPending || text.trim().length < 5}
          onClick={() => parse.mutate()}
          className="rounded bg-accent hover:opacity-90 px-3 py-2 text-sm text-white disabled:opacity-50"
        >
          {parse.isPending ? "Reading..." : "Fill the form"}
        </button>
        <p className="text-xs text-muted">
          The AI only fills the form below. Check it, then save.
        </p>
      </div>

      {preview && (
        <p className="text-sm text-gray-700">
          Review the details below. Fix anything that looks wrong, and add a
          URL if you have it.
        </p>
      )}

      <ProblemForm
        key={previewKey}
        initial={preview ?? {}}
        submitLabel="Save problem"
        loading={create.isPending}
        error={error}
        onSubmit={(payload) => { setError(""); create.mutate(payload); }}
      />
    </div>
  );
}