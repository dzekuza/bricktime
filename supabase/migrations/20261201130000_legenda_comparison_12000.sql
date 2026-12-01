-- Companion to 20261201002739: the live comparison table already says
-- "12 000" for Legenda (mega), but the last migration that wrote it
-- (20260724030000) set "11 000", so a database built from migrations showed
-- 12 000 on the card and 11 000 in the table. No-op on the live database.
update public.plans
set comparison_data = jsonb_set(comparison_data, '{Maks. kaladėlių}', '"12 000"')
where id = 'mega'
  and comparison_data->>'Maks. kaladėlių' is distinct from '12 000';

-- NOTE: rollback is the same statement with '"11 000"' (only if the table
-- should show 11 000 again).
