-- Live word flags: students subscribe instead of polling every 3 seconds.
-- REPLICA IDENTITY FULL lets a DELETE filtered by story_id reach the subscriber.
-- RLS still strips the delete payload down to the primary key; the client refetches.

ALTER TABLE public.word_flags REPLICA IDENTITY FULL;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.word_flags;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
