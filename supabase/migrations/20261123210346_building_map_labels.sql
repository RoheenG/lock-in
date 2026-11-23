-- =============================================================================
-- P12 — Friendly building names on map pins (RoheenG, 2026-11-23)
--
-- buildings.map_label: the short, friendly name on a pin ("Morisset", not "MRT").
-- Null = the app falls back to short_name. New school/building = set it here.
-- =============================================================================
alter table public.buildings add column map_label text
  check (map_label is null or char_length(map_label) between 1 and 16);

update public.buildings b set map_label = v.label
from (values
  ('MRT', 'Morisset'), ('TBT', 'Tabaret'), ('DMS', 'Desmarais'), ('UCU', 'UCU'), ('FSS', 'FSS'),
  ('CRX', 'CRX'), ('STEM', 'STEM'), ('MRN', 'Marion'), ('SITE', 'SITE')
) as v(short_name, label)
where b.short_name = v.short_name;
