"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useMe } from "@/hooks/useMe";
import { api } from "@/lib/api";

const links = [
  { href: "/problems", label: "Problems" },
  { href: "/revision", label: "Revision" },
  { href: "/dashboard", label: "Dashboard" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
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

  if (isLoading || !user) return <p className="p-6 text-sm text-muted">Loading...</p>;

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-6 text-sm">
          <span className="py-3 font-heading text-lg font-semibold tracking-tight">
            SolvoDesk
          </span>
          {links.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`-mb-px border-b-2 py-3 ${active
                    ? "border-accent font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                  }`}
              >
                {l.label}
              </Link>
            );
          })}
          <span className="ml-auto hidden text-muted sm:inline">{user.email}</span>
          <button onClick={logout} className="text-muted hover:text-ink">
            Log out
          </button>
        </div>
      </nav>
      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}