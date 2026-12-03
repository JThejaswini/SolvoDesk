"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useMe } from "@/hooks/useMe";
import { api } from "@/lib/api";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user, isLoading, isError } = useMe();

  useEffect(() => {
    if (isError) router.replace("/login");
  }, [isError, router]);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    queryClient.clear();
    router.replace("/login");
  }

  if (isLoading || !user) return <p className="p-6 text-sm">Loading...</p>;

  return (
    <div className="min-h-screen">
      <nav className="flex items-center gap-6 border-b px-6 py-3 text-sm">
        <span className="font-semibold">SolvoDesk</span>
        <Link href="/problems">Problems</Link>
        <Link href="/revision">Revision</Link>
        <Link href="/dashboard">Dashboard</Link>
        <span className="ml-auto text-gray-600">{user.email}</span>
        <button onClick={logout} className="underline">Log out</button>
      </nav>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}