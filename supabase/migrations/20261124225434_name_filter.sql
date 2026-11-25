-- =============================================================================
-- L6 (Younes-SEG): block offensive display names and programs (Apple guideline 1.2 asks for a
-- way to filter objectionable content). Server-side, so no client can skip it.
--
-- * banned_terms: the list (no client access; add a term = new migration, see MODERATION.md).
--   whole_word = true  -> only matches a whole word ("cock" blocks "cock", not "Hancock").
--   whole_word = false -> matches inside any word ("fuckface") and across single letters ("f.u.c.k").
--   Use false only for words that never appear inside normal names.
-- * name_text_allowed(): lowercases, strips accents, undoes simple l33t (0→o 1→i 3→e 4→a 5→s
--   7→t @→a $→s !→i) and checks the list.
-- * Trigger on profiles: rejects a new/changed display_name or program with 'name_not_allowed'
--   / 'program_not_allowed'. Existing rows are untouched until edited.
-- =============================================================================

create table public.banned_terms (
  term text primary key check (term ~ '^[a-z]+$'),
  whole_word boolean not null default true
);
alter table public.banned_terms enable row level security;
-- No policies: only security definer functions (and the service role) read it.
revoke all on public.banned_terms from anon, authenticated;

insert into public.banned_terms (term, whole_word) values
  -- English: never inside normal names, match anywhere
  ('fuck', false), ('motherfucker', false), ('nigger', false), ('nigga', false), ('faggot', false),
  ('asshole', false), ('bitch', false), ('whore', false), ('rapist', false), ('pedophile', false),
  ('paedophile', false), ('wetback', false),
  -- English: whole word only (they appear inside real names/words)
  ('shit', true), ('cunt', true), ('cock', true), ('pussy', true), ('slut', true), ('fag', true),
  ('dyke', true), ('tranny', true), ('retard', true), ('spic', true), ('kike', true),
  ('chink', true), ('gook', true), ('paki', true), ('beaner', true), ('rape', true),
  ('pedo', true), ('nazi', true), ('hitler', true), ('kkk', true), ('sex', true), ('ass', true),
  ('penis', true), ('vagina', true), ('cum', true), ('bastard', true), ('porn', true),
  -- French
  ('putain', false), ('salope', false), ('connard', false), ('connasse', false), ('encule', false),
  ('bougnoule', false), ('youpin', false),
  ('pute', true), ('nique', true), ('ntm', true), ('batard', true), ('pd', true),
  ('tapette', true), ('negre', true), ('merde', true);

-- true if the text contains no banned term.
create function public.name_text_allowed(p_text text)
returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_norm text;
  v_joined text;
  v_words text[];
begin
  if p_text is null or btrim(p_text) = '' then return true; end if;
  v_norm := translate(lower(p_text),
    'àâäáãåçéèêëíìîïñóòôöõúùûüýÿœæ013457@$!',
    'aaaaaaceeeeiiiinooooouuuuyyoaoieastasi');
  v_words := regexp_split_to_array(v_norm, '[^a-z]+');
  -- "f u c k" / "f.u.c.k": glue runs of single letters back together (not whole words, so
  -- "Obit Chang" is not read as "obitchang").
  v_joined := array_to_string(array(select w from unnest(v_words) w where length(w) = 1), '');
  return not exists (
    select 1 from public.banned_terms b
    where (b.whole_word and (b.term = any (v_words) or b.term || 's' = any (v_words)))
       or (not b.whole_word and (position(b.term in v_joined) > 0
                                 or exists (select 1 from unnest(v_words) w where position(b.term in w) > 0)))
  );
end $$;

revoke execute on function public.name_text_allowed(text) from public, anon;
grant execute on function public.name_text_allowed(text) to authenticated;

create function public.check_profile_text()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.display_name is distinct from (case when tg_op = 'UPDATE' then old.display_name end)
     and not public.name_text_allowed(new.display_name) then
    raise exception 'name_not_allowed' using errcode = '22023';
  end if;
  if new.program is distinct from (case when tg_op = 'UPDATE' then old.program end)
     and not public.name_text_allowed(new.program) then
    raise exception 'program_not_allowed' using errcode = '22023';
  end if;
  return new;
end $$;

revoke execute on function public.check_profile_text() from public, anon, authenticated;

create trigger profiles_check_text
  before insert or update of display_name, program on public.profiles
  for each row execute function public.check_profile_text();
