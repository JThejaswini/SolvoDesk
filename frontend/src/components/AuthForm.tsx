"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const body =
        mode === "register"
          ? { email, password, name: name || undefined }
          : { email, password };
      await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(body) });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      router.push("/problems");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const input = "w-full rounded border border-gray-300 p-2 text-sm";

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-24 max-w-sm space-y-3 rounded-md border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold">
        {mode === "login" ? "Log in to SolvoDesk" : "Create your account"}
      </h1>
      {mode === "register" && (
        <input className={input} placeholder="Name (optional)"
          value={name} onChange={(e) => setName(e.target.value)} />
      )}
      <input className={input} type="email" placeholder="Email" required
        value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={input} type="password" placeholder="Password (min 8 characters)" required
        value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={loading}
        className="w-full rounded bg-accent hover:opacity-90 p-2 text-sm text-white disabled:opacity-50">
        {loading ? "Please wait..." : mode === "login" ? "Log in" : "Register"}
      </button>
      <p className="text-sm text-muted">
        {mode === "login" ? (
          <>No account? <Link className="underline" href="/register">Register</Link></>
        ) : (
          <>Have an account? <Link className="underline" href="/login">Log in</Link></>
        )}
      </p>
    </form>
  );
}