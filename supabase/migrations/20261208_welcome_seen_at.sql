-- First-run welcome dismissal sticks to the account, not the browser.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS welcome_seen_at timestamp with time zone;

COMMENT ON COLUMN public.profiles.welcome_seen_at IS
  'When this account dismissed the first-run welcome. Null means not yet.';
