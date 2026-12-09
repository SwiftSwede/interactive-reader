-- Slice 103b. Where a class-vocab row came from.
-- lesson: the class story. conversation: something said before the story.
-- Null: a live tap or a convert. Students never see this column.

ALTER TABLE public.flashcard_items
  ADD COLUMN IF NOT EXISTS content_source text;

ALTER TABLE public.flashcard_items
  DROP CONSTRAINT IF EXISTS flashcard_items_content_source_check;

ALTER TABLE public.flashcard_items
  ADD CONSTRAINT flashcard_items_content_source_check
  CHECK (content_source IS NULL OR content_source IN ('lesson', 'conversation'));
