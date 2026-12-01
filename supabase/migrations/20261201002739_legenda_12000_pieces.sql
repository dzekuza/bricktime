-- Legenda (mega) card perk said "Iki 11 000 kaladėlių" while the comparison
-- table (comparison_data."Maks. kaladėlių") already said "12 000". 12 000 is correct.
-- Rollback: same statement with '12 000' and '11 000' swapped.
update public.plans
set perks = replace(perks::text, 'Iki 11 000 kaladėlių', 'Iki 12 000 kaladėlių')::jsonb
where id = 'mega'
  and perks::text like '%Iki 11 000 kaladėlių%';
