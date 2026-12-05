-- Slice 101: student flashcards. One collection per student.
-- flashcard_items is shared content: captured word + sentence, deck words,
-- and error-tag cloze lines. Writes are service-role only (capture action,
-- seed script, check-answer auto-add). flashcard_state mirrors
-- drill_item_state: a state row is collection membership.
-- Diary writes (flashcard_attempt, flashcard_item_graduated) stay on
-- learning_events via the service role.

CREATE TABLE IF NOT EXISTS public.flashcard_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  origin text NOT NULL CHECK (origin IN ('captured_word', 'deck', 'error_tag')),
  surface text NOT NULL,
  surface_key text NOT NULL,
  sentence_text text,
  sentence_key text,
  spanish text,
  level text CHECK (level IS NULL OR level IN ('pre_int', 'int')),
  tag_id uuid,
  deck_slug text,
  word_id uuid REFERENCES public.words(id) ON DELETE SET NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT flashcard_items_captured_shape CHECK (
    origin <> 'captured_word' OR (sentence_text IS NOT NULL AND sentence_key IS NOT NULL)
  ),
  CONSTRAINT flashcard_items_error_shape CHECK (
    origin <> 'error_tag' OR (tag_id IS NOT NULL AND level IS NOT NULL AND sentence_key IS NOT NULL)
  ),
  CONSTRAINT flashcard_items_deck_shape CHECK (
    origin <> 'deck' OR deck_slug IS NOT NULL
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS flashcard_items_captured_key
  ON public.flashcard_items (surface_key, sentence_key)
  WHERE origin = 'captured_word';

CREATE UNIQUE INDEX IF NOT EXISTS flashcard_items_deck_key
  ON public.flashcard_items (deck_slug, surface_key)
  WHERE origin = 'deck';

CREATE UNIQUE INDEX IF NOT EXISTS flashcard_items_error_key
  ON public.flashcard_items (tag_id, level, sentence_key)
  WHERE origin = 'error_tag';

CREATE INDEX IF NOT EXISTS flashcard_items_tag_level_idx
  ON public.flashcard_items (tag_id, level)
  WHERE origin = 'error_tag';

COMMENT ON TABLE public.flashcard_items IS
  'Slice 101 flashcard content. captured_word = surface + sentence (one item per pair), deck = word list rows (mcw-beginner, not served yet), error_tag = authored cloze lines per tag and level. tag_id has no FK, same convention as drill_items. Service-role writes; authenticated SELECT.';

ALTER TABLE public.flashcard_items ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.flashcard_items FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.flashcard_items TO authenticated;
GRANT ALL ON TABLE public.flashcard_items TO service_role;

DROP POLICY IF EXISTS "Authenticated can read flashcard items" ON public.flashcard_items;
CREATE POLICY "Authenticated can read flashcard items"
  ON public.flashcard_items
  FOR SELECT
  TO authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.flashcard_state (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.flashcard_items(id) ON DELETE CASCADE,
  source_story_id uuid REFERENCES public.stories(id) ON DELETE SET NULL,
  rounds integer NOT NULL DEFAULT 0,
  clean_recalls integer NOT NULL DEFAULT 0,
  mcq_used boolean NOT NULL DEFAULT false,
  last_practiced_at timestamptz,
  next_practice_at timestamptz,
  status text NOT NULL DEFAULT 'learning' CHECK (status IN ('learning', 'graduated')),
  graduated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);

CREATE INDEX IF NOT EXISTS flashcard_state_user_due_idx
  ON public.flashcard_state (user_id, next_practice_at);

COMMENT ON TABLE public.flashcard_state IS
  'Per-student spacing and graduation for one flashcard. The row is collection membership. source_story_id is set on first capture. Students read, insert, and update their own rows. Teachers read enrolled students.';

ALTER TABLE public.flashcard_state ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.flashcard_state FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.flashcard_state TO authenticated;
GRANT ALL ON TABLE public.flashcard_state TO service_role;

DROP POLICY IF EXISTS "Students can read own flashcard state" ON public.flashcard_state;
CREATE POLICY "Students can read own flashcard state"
  ON public.flashcard_state
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Students can insert own flashcard state" ON public.flashcard_state;
CREATE POLICY "Students can insert own flashcard state"
  ON public.flashcard_state
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Students can update own flashcard state" ON public.flashcard_state;
CREATE POLICY "Students can update own flashcard state"
  ON public.flashcard_state
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Teachers can read flashcard state for own students"
  ON public.flashcard_state;
CREATE POLICY "Teachers can read flashcard state for own students"
  ON public.flashcard_state
  FOR SELECT
  TO authenticated
  USING (public.teacher_owns_student(user_id));
