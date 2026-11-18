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

select * from finish();
rollback;
