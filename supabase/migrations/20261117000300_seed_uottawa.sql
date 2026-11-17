-- =============================================================================
-- Lock In — reference data: uOttawa, allowed domain, app config, buildings.
-- This is a migration (not seed.sql) because production needs it too.
--
-- TODO(verify): every building below has needs_verification = true.
-- Coordinates are approximate building centres and floor lists are best
-- guesses. Walk/check each one, fix it in a NEW migration, and set
-- needs_verification = false. Track progress in ISSUES.md.
-- =============================================================================

insert into public.schools (id, name, slug, timezone)
values ('00000000-0000-4000-8000-000000000001', 'University of Ottawa', 'uottawa', 'America/Toronto');

-- To add a school later: insert a schools row + its domain(s) in a new migration.
insert into public.school_email_domains (domain, school_id)
values ('uottawa.ca', '00000000-0000-4000-8000-000000000001');

insert into public.app_config (key, value) values
  ('max_session_minutes', '240'),
  ('session_length_options_minutes', '[60, 120, 180, 240]'),
  ('min_age', '18');

insert into public.buildings (school_id, name, short_name, latitude, longitude, floors, sort_order)
select '00000000-0000-4000-8000-000000000001'::uuid, b.name, b.short_name, b.lat, b.lng, b.floors, b.sort_order
from (values
  -- TODO(verify): coords + floors. Morisset Library, 65 University Pvt.
  ('Morisset Library',            'MRT',  45.41937, -75.68380, array['0','1','2','3','4'],        10),
  -- TODO(verify): coords + floors. Learning Crossroads, 100 Louis-Pasteur Pvt.
  ('Learning Crossroads (CRX)',   'CRX',  45.42086, -75.68095, array['1','2','3','4','5'],        20),
  -- TODO(verify): coords + floors. SITE, 800 King Edward Ave.
  ('SITE',                        'SITE', 45.41964, -75.67894, array['0','1','2','3','4','5'],    30),
  -- TODO(verify): coords + floors. STEM Complex, 150 Louis-Pasteur Pvt.
  ('STEM Complex',                'STEM', 45.42062, -75.67979, array['0','1','2','3','4','5','6'], 40),
  -- TODO(verify): coords + floors. Tabaret Hall, 75 Laurier Ave E.
  ('Tabaret Hall',                'TBT',  45.42456, -75.68620, array['0','1','2','3'],            50),
  -- TODO(verify): coords + floors. Desmarais, 55 Laurier Ave E (tall tower — confirm floor list).
  ('Desmarais Hall',              'DMS',  45.42353, -75.68730, array['1','2','3','4','5','6','7','8','9','10','11','12'], 60),
  -- TODO(verify): coords + floors. University Centre, 85 University Pvt.
  ('University Centre (UCU)',     'UCU',  45.42295, -75.68309, array['0','1','2','3'],            70),
  -- TODO(verify): coords + floors. Social Sciences Building, 120 University Pvt.
  ('Social Sciences (FSS)',       'FSS',  45.42155, -75.68210, array['1','2','3','4','5','6','7','8','9','10','11','12','13'], 80),
  -- TODO(verify): coords + floors. Marion Hall, 140 Louis-Pasteur Pvt.
  ('Marion Hall',                 'MRN',  45.42197, -75.67961, array['0','1','2','3','4'],        90)
) as b(name, short_name, lat, lng, floors, sort_order);
