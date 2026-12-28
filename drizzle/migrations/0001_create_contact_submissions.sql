CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_submissions_name_length CHECK (char_length(trim(name)) BETWEEN 1 AND 100),
  CONSTRAINT contact_submissions_email_length CHECK (char_length(trim(email)) BETWEEN 1 AND 255),
  CONSTRAINT contact_submissions_message_length CHECK (char_length(trim(message)) BETWEEN 1 AND 2000)
);

CREATE INDEX contact_submissions_created_at_idx ON public.contact_submissions (created_at DESC);

GRANT ALL ON public.contact_submissions TO service_role;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;