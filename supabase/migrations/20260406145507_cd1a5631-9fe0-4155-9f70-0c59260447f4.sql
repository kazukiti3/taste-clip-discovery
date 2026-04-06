ALTER TABLE public.seats
  ALTER COLUMN x TYPE numeric USING x::numeric,
  ALTER COLUMN y TYPE numeric USING y::numeric,
  ALTER COLUMN width TYPE numeric USING width::numeric,
  ALTER COLUMN height TYPE numeric USING height::numeric;