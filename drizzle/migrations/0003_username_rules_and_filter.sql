-- 1. Resolve the one duplicate so usernames can be unique
UPDATE public.profiles p
SET username = 'ChuckTheTruck2'
WHERE p.username = 'ChuckTheTruck'
  AND NOT EXISTS (SELECT 1 FROM public.scores s WHERE s.user_id = p.id)
  AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id AND u.last_sign_in_at IS NULL);

CREATE UNIQUE INDEX profiles_username_lower_key ON public.profiles (lower(username));

-- 2. Private word lists
CREATE TABLE public.blocked_username_terms (
  term text PRIMARY KEY CHECK (term ~ '^[a-z]+$'),
  match_kind text NOT NULL CHECK (match_kind IN ('contains', 'exact'))
);
GRANT ALL ON public.blocked_username_terms TO service_role;
ALTER TABLE public.blocked_username_terms ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.allowed_username_terms (
  term text PRIMARY KEY CHECK (term ~ '^[a-z]+$')
);
GRANT ALL ON public.allowed_username_terms TO service_role;
ALTER TABLE public.allowed_username_terms ENABLE ROW LEVEL SECURITY;

INSERT INTO public.blocked_username_terms (term, match_kind)
SELECT unnest(ARRAY[
  'fuck','fuk','fck','fcuk','phuck','phuk','fuq','shit','bitch','biatch','cunt','cock','dick','penis','vagina','pussy',
  'boob','titties','whore','slut','bastard','asshole','arsehole','badass','dumbass','jackass','fatass','wank','twat',
  'porn','sex','horny','nude','orgasm','blowjob','handjob','rimjob','jizz','cumshot','dildo','masturbat','rapist',
  'molest','pedo','paedo','nigger','nigga','negro','faggot','dyke','retard','tranny','chink','kike','wetback',
  'nazi','hitler','kkk','heil','jihad','terrorist','suicide','killyourself','cocaine','heroin','marijuana',
  'damn','piss','douche','bollock','bugger','skank','milf','erection','testicle','scrotum','genital','nipple','clit',
  'hentai','fetish','bdsm','stripper','prostitut','onlyfans','xxx','stfu','gtfo',
  'admin','moderator','wordflood','official','nocodecharlie'
]), 'contains';

INSERT INTO public.blocked_username_terms (term, match_kind)
SELECT unnest(ARRAY[
  'ass','asses','arse','tit','tits','cum','anal','anus','rape','raper','raping','crap','hoe','hoes','thot','prick',
  'hooker','boner','spic','gook','beaner','coon','fag','fags','homo','lesbo','meth','weed','kys','isis','wtf',
  'mod','mods','support','staff','system','root','owner','null','undefined','anonymous'
]), 'exact';

INSERT INTO public.allowed_username_terms (term)
SELECT unnest(ARRAY[
  'scunthorpe','cockatoo','cockatiel','cockpit','peacock','hancock','cocktail','cockroach','cockerel','woodcock',
  'dickens','dickinson','dickson','shitake','shiitake','essex','sussex','middlesex','sextet','sextant','sexton','unisex',
  'torpedo','speedo','pedometer','sheila','booboo','boobear','swank','twatch','twater','vandyke','therapist',
  'thorny','pussycat','pussywillow','congenital','heroine','montenegro'
]);

-- 3. The check itself: returns null when fine, else 'format', 'blocked' or 'taken'
CREATE OR REPLACE FUNCTION public.username_problem(candidate text, ignore_profile uuid DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  raw text := coalesce(candidate, '');
  low text;
  low_mapped text;
  mapped text;
  plain text;
  mapped_open text;
  plain_open text;
  allow record;
BEGIN
  IF raw !~ '^[A-Za-z0-9_]{3,20}$' THEN
    RETURN 'format';
  END IF;

  low := lower(raw);
  low_mapped := translate(low, '013457', 'oieast');
  mapped := regexp_replace(low_mapped, '[^a-z]', '', 'g');
  plain := regexp_replace(low, '[^a-z]', '', 'g');

  mapped_open := mapped;
  plain_open := plain;
  FOR allow IN SELECT term FROM public.allowed_username_terms LOOP
    mapped_open := replace(mapped_open, allow.term, ' ');
    plain_open := replace(plain_open, allow.term, ' ');
  END LOOP;

  IF EXISTS (
    SELECT 1
    FROM public.blocked_username_terms t
    CROSS JOIN LATERAL (SELECT regexp_replace(t.term, '(.)', '\1+', 'g') AS pat) x
    WHERE (t.match_kind = 'contains' AND (mapped_open ~ x.pat OR plain_open ~ x.pat))
       OR (t.match_kind = 'exact' AND EXISTS (
            SELECT 1
            FROM unnest(
              ARRAY[mapped, plain]
              || regexp_split_to_array(low_mapped, '[^a-z]+')
              || regexp_split_to_array(low, '[^a-z]+')
            ) AS seg
            WHERE seg ~ ('^' || x.pat || '$')
          ))
  ) THEN
    RETURN 'blocked';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE lower(p.username) = low AND (ignore_profile IS NULL OR p.id <> ignore_profile)
  ) THEN
    RETURN 'taken';
  END IF;

  RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.username_problem(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.username_problem(text, uuid) TO anon, authenticated, service_role;

-- 4. Enforce on every new or changed username
CREATE OR REPLACE FUNCTION public.enforce_username_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  problem text;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.username IS NOT DISTINCT FROM OLD.username THEN
    RETURN NEW;
  END IF;
  NEW.username := btrim(coalesce(NEW.username, ''));
  problem := public.username_problem(NEW.username, NEW.id);
  IF problem IS NOT NULL THEN
    RAISE EXCEPTION 'username_%', problem USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.enforce_username_rules() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER profiles_enforce_username_rules
BEFORE INSERT OR UPDATE OF username ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.enforce_username_rules();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (NEW.id, btrim(NEW.raw_user_meta_data->>'username'));
  RETURN NEW;
END;
$$;