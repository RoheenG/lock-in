-- =============================================================================
-- L6 follow-up (Younes-SEG): a much bigger word list, and two more spelling tricks.
--
-- * Words: the English + French lists of LDNOOBW ("List of Dirty, Naughty, Obscene, and
--   Otherwise Bad Words", (c) Shutterstock, CC BY 4.0, see LICENSES.md), normalized the same
--   way as names (lowercase, no accents, l33t undone), plus a few common misspellings.
--   All whole-word. Left OUT on purpose because they are real names, surnames, everyday words or
--   real programs: e.g. Butt, Hooker, Poon, Coon, Santorum, Lolita, Quim, Shota, Mong, Anal,
--   Negro, Semen, Dick, "sexuality", and French Peter (= péter), bite, Gerber, chatte, baiser.
-- * name_text_allowed() now also checks the text with v read as u ("fvck", "cvnt") and with
--   runs of 3+ identical letters squeezed ("fuuuuck", "shiiiit"). Squeezing only 3+ keeps
--   "ass" from turning into "as".
-- =============================================================================

insert into public.banned_terms (term) values
  ('acrotomophilia'), ('anilingus'), ('anus'), ('apeshit'), ('arsehole'), ('ass'), ('asshole'), ('assmunch'),
  ('autoerotic'), ('babeland'), ('bangbros'), ('bangbus'), ('bareback'), ('barenaked'), ('bastard'), ('bastardo'),
  ('bbw'), ('bdsm'), ('beaner'), ('beaners'), ('beastiality'), ('bestiality'), ('beyotch'), ('biatch'),
  ('bigornette'), ('bimbos'), ('birdlock'), ('bitch'), ('bitches'), ('bloblos'), ('blowjob'), ('blumpkin'),
  ('bollocks'), ('bondage'), ('boner'), ('boob'), ('boobs'), ('brackmard'), ('branlage'), ('branler'),
  ('branlette'), ('branleur'), ('branleuse'), ('bukkake'), ('bulldyke'), ('bullshit'), ('bunghole'), ('busty'),
  ('buttcheeks'), ('butthole'), ('camgirl'), ('camslut'), ('camwhore'), ('carpetmuncher'), ('chiasse'), ('chier'),
  ('chiottes'), ('cialis'), ('circlejerk'), ('clit'), ('clito'), ('clitoris'), ('clusterfuck'), ('cock'),
  ('cocks'), ('connard'), ('connasse'), ('conne'), ('coprolagnia'), ('coprophilia'), ('cornhole'), ('couilles'),
  ('cramouille'), ('creampie'), ('cum'), ('cumming'), ('cumshot'), ('cumshots'), ('cunnilingus'), ('cunt'),
  ('darkie'), ('daterape'), ('deconne'), ('deconner'), ('deepthroat'), ('dendrophilia'), ('dildo'), ('dingleberries'),
  ('dingleberry'), ('doggiestyle'), ('doggystyle'), ('dolcett'), ('dominatrix'), ('dommes'), ('dvda'), ('ecchi'),
  ('ejaculation'), ('emmerdant'), ('emmerder'), ('emmerdeur'), ('emmerdeuse'), ('encule'), ('enculee'), ('enculeur'),
  ('enculeurs'), ('enfoire'), ('enfoiree'), ('erotic'), ('erotism'), ('etron'), ('eunuch'), ('fag'),
  ('faggot'), ('fck'), ('fcuk'), ('fecal'), ('felch'), ('fellatio'), ('feltch'), ('femdom'),
  ('figging'), ('fingerbang'), ('fingering'), ('fisting'), ('footjob'), ('foutre'), ('frotting'), ('fuck'),
  ('fucker'), ('fuckers'), ('fuckin'), ('fucking'), ('fucktards'), ('fudgepacker'), ('fuk'), ('fukk'),
  ('futanari'), ('gangbang'), ('genitals'), ('goatcx'), ('goatse'), ('gokkun'), ('goodpoop'), ('goregasm'),
  ('gouine'), ('grogniasse'), ('grope'), ('handjob'), ('hentai'), ('homoerotic'), ('honkey'), ('horny'),
  ('humping'), ('incest'), ('jailbait'), ('jigaboo'), ('jiggaboo'), ('jiggerboo'), ('jizz'), ('juggs'),
  ('kike'), ('kinbaku'), ('kinkster'), ('kinky'), ('knobbing'), ('livesex'), ('lovemaking'), ('masturbate'),
  ('masturbating'), ('masturbation'), ('merde'), ('merdeuse'), ('merdeux'), ('milf'), ('motherfucker'), ('muffdiving'),
  ('nambla'), ('nawashi'), ('negre'), ('neonazi'), ('nigga'), ('nigger'), ('nimphomania'), ('nipple'),
  ('nipples'), ('nsfw'), ('nude'), ('nudity'), ('nutten'), ('nympho'), ('nymphomania'), ('octopussy'),
  ('omorashi'), ('orgasm'), ('orgy'), ('paedophile'), ('paki'), ('palucher'), ('panties'), ('panty'),
  ('pede'), ('pedobear'), ('pedophile'), ('pegging'), ('penis'), ('phuck'), ('pikey'), ('pisser'),
  ('pissing'), ('pisspig'), ('playboy'), ('ponyplay'), ('poof'), ('poontang'), ('poopchute'), ('porn'),
  ('porno'), ('pornography'), ('pouffiasse'), ('pthc'), ('pubes'), ('punany'), ('pussy'), ('putain'),
  ('pute'), ('queaf'), ('queef'), ('raghead'), ('rape'), ('raping'), ('rapist'), ('rectum'),
  ('rimjob'), ('rimming'), ('sadism'), ('salaud'), ('salope'), ('scat'), ('schlong'), ('scissoring'),
  ('sex'), ('sexcam'), ('sexo'), ('sexy'), ('shemale'), ('shibari'), ('shit'), ('shitblimp'),
  ('shite'), ('shitty'), ('shrimping'), ('slanteye'), ('slut'), ('smut'), ('snatch'), ('snowballing'),
  ('sodomize'), ('sodomy'), ('spastic'), ('spic'), ('splooge'), ('spooge'), ('spunk'), ('strapon'),
  ('strappado'), ('suce'), ('swastika'), ('swinger'), ('tapette'), ('teuch'), ('threesome'), ('throating'),
  ('thumbzilla'), ('tits'), ('titties'), ('titty'), ('topless'), ('tosser'), ('towelhead'), ('tranny'),
  ('tribadism'), ('tringler'), ('troncher'), ('tubgirl'), ('turlute'), ('tushy'), ('twat'), ('twink'),
  ('twinkie'), ('undressing'), ('upskirt'), ('urophilia'), ('vagina'), ('viagra'), ('vibrator'), ('vorarephilia'),
  ('voyeur'), ('voyeurweb'), ('voyuer'), ('vulva'), ('wank'), ('wetback'), ('whore'), ('worldsex'),
  ('xxx'), ('yaoi'), ('yiffy'), ('zigounette'), ('zoophilia')
on conflict (term) do nothing;

create or replace function public.name_text_allowed(p_text text)
returns boolean
language plpgsql stable security definer set search_path = ''
as $$
declare
  v_base text;
  v_variant text;
  v_words text[];
  v_joined text;
begin
  if p_text is null or btrim(p_text) = '' then return true; end if;
  v_base := translate(lower(p_text),
    'àâäáãåçéèêëíìîïñóòôöõúùûüýÿœæ013457@$!',
    'aaaaaaceeeeiiiinooooouuuuyyoaoieastasi');
  foreach v_variant in array array[
    v_base,
    translate(v_base, 'v', 'u'),
    regexp_replace(v_base, '([a-z])\1\1+', '\1', 'g'),
    regexp_replace(translate(v_base, 'v', 'u'), '([a-z])\1\1+', '\1', 'g')
  ] loop
    v_words := regexp_split_to_array(v_variant, '[^a-z]+');
    -- "f u c k" / "f.u.c.k": glue runs of single letters back together (not whole words, so
    -- "Obit Chang" is not read as "obitchang").
    v_joined := array_to_string(array(select w from unnest(v_words) w where length(w) = 1), '');
    if exists (
      select 1 from public.banned_terms b
      where (b.whole_word and (b.term = any (v_words) or b.term || 's' = any (v_words)))
         or (not b.whole_word and (position(b.term in v_joined) > 0
                                   or exists (select 1 from unnest(v_words) w where position(b.term in w) > 0)))
    ) then
      return false;
    end if;
  end loop;
  return true;
end $$;

revoke execute on function public.name_text_allowed(text) from public, anon;
grant execute on function public.name_text_allowed(text) to authenticated;