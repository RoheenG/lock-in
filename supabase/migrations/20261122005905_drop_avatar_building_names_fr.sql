-- =============================================================================
-- H6 + S6 (RoheenG, 2026-11-22)
-- H6: drop profiles.avatar — the old avatar-builder JSON. Unused since H5 (icons): no RPC,
--     view or app code reads or writes it, and clients lost the UPDATE grant in H5.
-- S6: French building names. buildings.name_fr (optional); the app shows it when the
--     language is French, else `name`. New buildings: add name_fr in the same migration.
-- =============================================================================

alter table public.profiles drop column avatar;

alter table public.buildings add column name_fr text check (name_fr is null or char_length(btrim(name_fr)) between 1 and 80);

update public.buildings b
set name_fr = v.name_fr
from (values
  ('MRT',  'Bibliothèque Morisset'),
  ('CRX',  'Carrefour des apprentissages (CRX)'),
  ('SITE', 'SITE'),
  ('STEM', 'Complexe STIM'),
  ('TBT',  'Pavillon Tabaret'),
  ('DMS',  'Pavillon Desmarais'),
  ('UCU',  'Centre universitaire (UCU)'),
  ('FSS',  'Pavillon des sciences sociales (FSS)'),
  ('MRN',  'Pavillon Marion')
) as v(short_name, name_fr)
where b.short_name = v.short_name
  and b.school_id = (select id from public.schools where slug = 'uottawa');
