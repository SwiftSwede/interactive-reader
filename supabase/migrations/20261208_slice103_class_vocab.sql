-- Slice 103: class vocabulary. One origin on flashcard_items, linked to
-- the course session. Writes stay on the service role, same as capture.
-- A student save copies the row into captured_word. Quitar sets active
-- false; a later import of the same key does not turn it back on.

ALTER TABLE public.flashcard_items
  ADD COLUMN IF NOT EXISTS course_session_id uuid REFERENCES public.course_sessions(id) ON DELETE CASCADE;

ALTER TABLE public.flashcard_items
  DROP CONSTRAINT IF EXISTS flashcard_items_origin_check;

ALTER TABLE public.flashcard_items
  ADD CONSTRAINT flashcard_items_origin_check
  CHECK (origin IN ('captured_word', 'deck', 'error_tag', 'class_vocab'));

ALTER TABLE public.flashcard_items
  DROP CONSTRAINT IF EXISTS flashcard_items_class_shape;

ALTER TABLE public.flashcard_items
  ADD CONSTRAINT flashcard_items_class_shape CHECK (
    origin <> 'class_vocab'
    OR (
      course_session_id IS NOT NULL
      AND sentence_text IS NOT NULL
      AND sentence_key IS NOT NULL
      AND spanish IS NOT NULL
    )
  );

CREATE UNIQUE INDEX IF NOT EXISTS flashcard_items_class_key
  ON public.flashcard_items (course_session_id, surface_key, sentence_key)
  WHERE origin = 'class_vocab';

CREATE INDEX IF NOT EXISTS flashcard_items_class_session_idx
  ON public.flashcard_items (course_session_id, created_at)
  WHERE origin = 'class_vocab' AND active;

COMMENT ON COLUMN public.flashcard_items.course_session_id IS
  'Slice 103. Set on origin class_vocab. The session list students opt into after class.';
