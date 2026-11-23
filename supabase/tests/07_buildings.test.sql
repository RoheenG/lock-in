-- Building pins must be on the main uOttawa campus (catches a pin like Morisset's that
-- landed across the canal). Box: Laurier Ave E (north) to the Queensway side of SITE
-- (south), the canal/Nicholas St (west) to King Edward Ave (east), with a small margin.
begin;
select no_plan();

select is((select count(*)::int from public.buildings b join public.schools s on s.id = b.school_id where s.slug = 'uottawa'),
  9, 'nine uOttawa buildings');
select is((select string_agg(short_name, ', ') from public.buildings
           where not (latitude between 45.4185 and 45.4255 and longitude between -75.6890 and -75.6775)), null,
  'every building pin is inside the main campus');
select ok((select latitude from public.buildings where short_name = 'MRT') > 45.4225,
  'Morisset is north of FSS/UCU side, next to UCU (not across the canal)');
select ok((select abs(m.latitude - u.latitude) < 0.0010 and abs(m.longitude - u.longitude) < 0.0010
           from public.buildings m, public.buildings u where m.short_name = 'MRT' and u.short_name = 'UCU'),
  'Morisset is within ~100 m of UCU');
select is((select count(*)::int from public.buildings where cardinality(floors) = 0), 0, 'every building has floors');

-- S6 / H6
select is((select count(*)::int from public.buildings where name_fr is null), 0, 'every uOttawa building has a French name');
select is((select name_fr from public.buildings where short_name = 'MRT'), 'Bibliothèque Morisset', 'French name for Morisset');
select is((select map_label from public.buildings where short_name = 'MRT'), 'Morisset', 'friendly pin name for Morisset (P12)');
select is((select count(*)::int from public.buildings where map_label is null), 0, 'every uOttawa building has a pin name');
select throws_ok($$ update public.buildings set map_label = '' where short_name = 'MRT' $$, '23514', null,
  'pin names cannot be empty');
select hasnt_column('public', 'profiles', 'avatar', 'the old avatar JSON column is gone (H6)');

select * from finish();
rollback;
