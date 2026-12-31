import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

interface AuthHandlerProps {
  onUserChange: (user: User | null) => void;
  pendingScore: number | null;
  onScoreSaved: () => void;
}

const AuthHandler = ({
  onUserChange,
  pendingScore,
  onScoreSaved,
}: AuthHandlerProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const callbacks = useRef({ onUserChange, onScoreSaved });
  const [userId, setUserId] = useState<string | null>(null);
  const attemptedSave = useRef<string | null>(null);

  useEffect(() => {
    callbacks.current = { onUserChange, onScoreSaved };
  }, [onUserChange, onScoreSaved]);

  // Never re-subscribe because the parent rendered, and never call auth or the
  // database from inside this callback (the auth client holds its session lock).
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      callbacks.current.onUserChange(session?.user ?? null);
      setUserId(session?.user.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Effects run outside the auth callback. Claim the pending score before starting
  // the request so repeated SIGNED_IN events on tab focus cannot save it twice.
  useEffect(() => {
    if (pendingScore === null) {
      attemptedSave.current = null;
      return;
    }
    if (!userId) return;
    const key = `${userId}:${pendingScore}`;
    if (attemptedSave.current === key) return;
    attemptedSave.current = key;

    const saveScore = async () => {
      try {
        const { error } = await supabase
          .from("scores")
          .insert([{ user_id: userId, score: pendingScore }]);

        if (error) {
          console.error("Error saving score:", error);
          throw error;
        }

        callbacks.current.onScoreSaved();
        void queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
        toast({
          title: "Score Saved!",
          description: "Your score has been added to the leaderboard.",
        });
      } catch (error) {
        console.error("Error saving score:", error);
        toast({
          title: "Error Saving Score",
          description: "There was a problem saving your score.",
          variant: "destructive",
        });
      }
    };
    void saveScore();
  }, [pendingScore, userId, queryClient, toast]);

  return null;
};

export default AuthHandler;
