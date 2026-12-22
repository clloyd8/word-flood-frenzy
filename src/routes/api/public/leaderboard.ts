import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { SCORE_COLUMNS, ScoreEntry, toScoreEntry } from "@/lib/api-schemas/scores";

export const Route = createFileRoute("/api/public/leaderboard")({
  server: {
    handlers: apiHandlers(
      // Public: the leaderboard is already readable by anyone on the website.
      apiGet({
        name: "listLeaderboard",
        public: true,
        // `since` is the start of the player's own day, so "Daily" matches the website.
        input: z.object({ since: z.iso.datetime({ offset: true }).optional() }),
        output: z.object({ scores: z.array(ScoreEntry) }),
        handler: async ({ input, supabase }) => {
          let query = supabase.from("scores").select(SCORE_COLUMNS);
          if (input.since) query = query.gte("created_at", input.since);
          const { data, error } = await query
            .order("score", { ascending: false })
            .order("id", { ascending: true })
            .limit(10);
          if (error) throw error;
          return { scores: data.map(toScoreEntry) };
        },
      }),
    ),
  },
});
