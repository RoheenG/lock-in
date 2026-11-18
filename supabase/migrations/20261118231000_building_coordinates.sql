-- =============================================================================
-- B7/F8 — correct building pin coordinates.
--
-- Found on an iPhone (Expo Go): Morisset's pin sat ~430 m south, across the canal side
-- of campus, instead of next to UCU. All 9 pins are now the building footprint
-- centres from OpenStreetMap (Nominatim, building features, looked up 2026-11-18),
-- matched by name AND street address. Floors are unchanged — still to be verified on
-- campus (B7), so needs_verification stays true.
--
--  code  building (OSM)                     address                       moved by
--  MRT   Morisset Hall (library)            65 Université Private         ~430 m
--  CRX   Learning Crossroads                100 Louis-Pasteur Private     ~140 m
--  SITE  SITE                               800 King Edward Avenue        ~ 35 m
--  STEM  STEM Complex                       150 Louis-Pasteur Private     ~ 60 m
--  TBT   Tabaret Hall                       550 Cumberland Street         ~ 25 m
--  DMS   Desmarais Building                 55 Laurier Avenue East        ~ 40 m
--  UCU   Jock Turcot University Centre      85 Université Private         ~ 60 m
--  FSS   Faculty of Social Sciences         120 Université Private        ~135 m
--  MRN   Marion Hall                        140 Louis-Pasteur Private     ~205 m
-- =============================================================================

update public.buildings b
set latitude = c.lat, longitude = c.lng
from (values
  ('MRT',  45.4231765, -75.6842541),
  ('CRX',  45.4220360, -75.6816671),
  ('SITE', 45.4193400, -75.6787561),
  ('STEM', 45.4202306, -75.6804469),
  ('TBT',  45.4245145, -75.6864954),
  ('DMS',  45.4238960, -75.6872017),
  ('UCU',  45.4225935, -75.6837924),
  ('FSS',  45.4215727, -75.6838303),
  ('MRN',  45.4204565, -75.6813512)
) as c(code, lat, lng)
where b.short_name = c.code
  and b.school_id = (select id from public.schools where slug = 'uottawa');
