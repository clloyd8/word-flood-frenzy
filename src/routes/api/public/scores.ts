import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { SCORE_COLUMNS, ScoreEntry, toScoreEntry } from "@/lib/api-schemas/scores";

export const Route = createFileRoute("/api/public/scores")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyScores",
        output: z.object({ scores: z.array(ScoreEntry) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("scores")
            .select(SCORE_COLUMNS)
            .eq("user_id", userId)
            .order("score", { ascending: false })
            .order("id", { ascending: true })
            .limit(5);
          if (error) throw error;
          return { scores: data.map(toScoreEntry) };
        },
      }),
      apiPost({
        name: "submitScore",
        input: z.object({ score: z.number().int().positive() }),
        output: z.object({ id: z.number().int(), score: z.number().int() }),
        handler: async ({ input, supabase, userId }) => {
          // The owner is the verified caller, never a value from the phone. The database's own
          // score checks (multiple of 5, pace, cooldown) stay the authority and reject the rest.
          const { data, error } = await supabase
            .from("scores")
            .insert({ user_id: userId, score: input.score })
            .select("id, score")
            .single();
          if (error) {
            if (error.code === "P0001") throw apiError(422, "Score rejected");
            throw error;
          }
          return data;
        },
      }),
    ),
  },
});
