import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyProfile",
        output: z.object({ username: z.string() }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
          if (error) throw error;
          return { username: data?.username?.trim() || "Anonymous" };
        },
      }),
      // In-app account deletion, which the App Store requires of apps with sign-up.
      apiDelete({
        name: "deleteAccount",
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          // Scores cannot be deleted by players, so this one step runs with the privileged client,
          // always scoped to the verified caller's own id.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const scores = await supabaseAdmin.from("scores").delete().eq("user_id", userId);
          if (scores.error) throw scores.error;
          const profile = await supabaseAdmin.from("profiles").delete().eq("id", userId);
          if (profile.error) throw profile.error;
          const user = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (user.error) throw user.error;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
