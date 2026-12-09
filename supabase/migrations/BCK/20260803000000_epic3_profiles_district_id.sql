ALTER TABLE public.profiles
  DROP COLUMN IF EXISTS district,
  ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id) ON DELETE SET NULL;
