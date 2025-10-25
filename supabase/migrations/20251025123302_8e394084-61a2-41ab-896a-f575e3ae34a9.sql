-- Add a manual, human-settable code for works
ALTER TABLE public.works
ADD COLUMN IF NOT EXISTS code TEXT;

-- Enforce case-insensitive uniqueness for codes when provided
CREATE UNIQUE INDEX IF NOT EXISTS works_code_unique_idx
ON public.works (LOWER(code))
WHERE code IS NOT NULL;