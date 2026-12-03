import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type User = { id: string; email: string; name: string | null };

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => api<{ user: User }>("/auth/me").then((r) => r.user),
  });
}