import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/username-check")({
  server: {
    handlers: apiHandlers(
      // Public: sign-up screens ask whether a username can be used before creating the account.
      // It answers only yes or no with a reason; the backend enforces the same rules at sign-up.
      apiGet({
        name: "checkUsername",
        public: true,
        input: z.object({ username: z.string().max(64) }),
        output: z.object({
          ok: z.boolean(),
          reason: z.enum(["format", "blocked", "taken"]).nullable(),
        }),
        handler: async ({ input, supabase }) => {
          const { data, error } = await supabase.rpc("username_problem", { candidate: input.username.trim() });
          if (error) throw error;
          if (data === null) return { ok: true, reason: null };
          if (data === "format") return { ok: false, reason: "format" as const };
          if (data === "taken") return { ok: false, reason: "taken" as const };
          if (data === "blocked") return { ok: false, reason: "blocked" as const };
          throw new Error("Unexpected username check result");
        },
      }),
    ),
  },
});
