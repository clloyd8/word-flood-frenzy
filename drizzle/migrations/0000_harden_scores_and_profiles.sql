CREATE INDEX IF NOT EXISTS scores_user_id_created_at_idx ON public.scores (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.validate_score_insert()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  prev_at timestamptz;
  gap_seconds numeric;
BEGIN
  -- The save time is always the server's, never the caller's.
  NEW.created_at := now();

  IF NEW.score IS NULL OR NEW.score <= 0 OR NEW.score % 5 <> 0 OR NEW.score > 20000 THEN
    RAISE EXCEPTION 'Score is not a valid game result' USING ERRCODE = 'check_violation';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text));

  SELECT max(created_at) INTO prev_at FROM public.scores WHERE user_id = NEW.user_id;

  IF prev_at IS NOT NULL THEN
    gap_seconds := extract(epoch FROM (now() - prev_at));
    -- A game cannot end before the 36-tile board has filled (about 45 seconds),
    -- and points cannot be earned faster than about 20 per second.
    IF gap_seconds < 40 OR NEW.score > gap_seconds * 20 THEN
      RAISE EXCEPTION 'Score was submitted too quickly after the previous one' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_score_insert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS validate_score_insert ON public.scores;
CREATE TRIGGER validate_score_insert
BEFORE INSERT ON public.scores
FOR EACH ROW EXECUTE FUNCTION public.validate_score_insert();

DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;

CREATE POLICY "Visitors can view leaderboard players"
ON public.profiles FOR SELECT TO anon
USING (id IN (SELECT user_id FROM public.scores));

CREATE POLICY "Players can view own profile and leaderboard players"
ON public.profiles FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR id IN (SELECT user_id FROM public.scores));