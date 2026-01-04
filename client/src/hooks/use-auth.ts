import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useUser() {
  return useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch user");
      // The schema allows null for unauthorized, so we handle 200 OK which might return null if backend logic dictates,
      // or standard 401 handling in queryClient might catch it first.
      // Assuming 200 OK returns User | null based on session.
      return api.auth.me.responses[200].parse(await res.json());
    },
    retry: false,
  });
}
