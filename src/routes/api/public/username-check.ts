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
          const reason = data === "format" || data === "blocked" || data === "taken" ? data : null;
          if (data && !reason) throw new Error("Unexpected username check result");
          return { ok: reason === null, reason };
        },
      }),
    ),
  },
});
