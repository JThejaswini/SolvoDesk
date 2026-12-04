"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import ProblemForm from "@/components/ProblemForm";

export default function NewProblemPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");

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
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Add problem</h1>
      <ProblemForm
        submitLabel="Save problem"
        loading={create.isPending}
        error={error}
        onSubmit={(payload) => { setError(""); create.mutate(payload); }}
      />
    </div>
  );
}