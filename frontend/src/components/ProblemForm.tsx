"use client";
import { useState } from "react";
import type { Difficulty } from "@/lib/types";

export type FormInitial = {
  title?: string;
  difficulty?: Difficulty | "";
  platform?: string | null;
  url?: string | null;
  notes?: string | null;
  solved?: boolean;
  needsRevision?: boolean;
  tags?: string[];
};

export default function ProblemForm({
  initial = {},
  submitLabel,
  onSubmit,
  loading,
  error,
}: {
  initial?: FormInitial;
  submitLabel: string;
  onSubmit: (payload: Record<string, unknown>) => void;
  loading: boolean;
  error: string;
}) {
  const [title, setTitle] = useState(initial.title ?? "");
  const [difficulty, setDifficulty] = useState(initial.difficulty ?? "");
  const [platform, setPlatform] = useState(initial.platform ?? "");
  const [url, setUrl] = useState(initial.url ?? "");
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [solved, setSolved] = useState(initial.solved ?? false);
  const [needsRevision, setNeedsRevision] = useState(initial.needsRevision ?? false);
  const [tags, setTags] = useState((initial.tags ?? []).join(", "));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      title,
      difficulty,
      solved,
      needsRevision,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    // Leave out empty optional fields; the backend rejects empty strings
    if (platform.trim()) payload.platform = platform.trim();
    if (url.trim()) payload.url = url.trim();
    if (notes.trim()) payload.notes = notes.trim();
    onSubmit(payload);
  }

  const field = "w-full rounded border border-gray-300 p-2 text-sm";
  const label = "mb-1 block text-sm font-medium";

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <div>
        <label className={label}>Title</label>
        <input className={field} required value={title}
          onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="flex gap-4">
        <div className="flex-1">
          <label className={label}>Difficulty</label>
          <select className={field} required value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            <option value="">Select...</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
        <div className="flex-1">
          <label className={label}>Platform</label>
          <input className={field} placeholder="LeetCode" value={platform}
            onChange={(e) => setPlatform(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={label}>Problem URL</label>
        <input className={field} placeholder="https://..." value={url}
          onChange={(e) => setUrl(e.target.value)} />
      </div>
      <div>
        <label className={label}>Tags (comma separated)</label>
        <input className={field} placeholder="Graph, DFS, BFS" value={tags}
          onChange={(e) => setTags(e.target.value)} />
      </div>
      <div>
        <label className={label}>Notes</label>
        <textarea className={field} rows={4} value={notes}
          onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="flex gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={solved}
            onChange={(e) => setSolved(e.target.checked)} /> Solved
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={needsRevision}
            onChange={(e) => setNeedsRevision(e.target.checked)} /> Needs revision
        </label>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading}
        className="rounded bg-accent hover:opacity-90 px-4 py-2 text-sm text-white disabled:opacity-50">
        {loading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}