-- Apply after diet.sql. Public reference foods only; member records are untouched.
create or replace function public.food_quality_flags(ref numeric, energy numeric, c numeric, p numeric, f numeric)
returns text[] language sql immutable security invoker set search_path = '' as $$
  select array_remove(array[
    case when ref is null or ref <= 0 or ref::text in ('NaN','Infinity','-Infinity') then 'invalid_reference_mass' end,
    case when energy < 0 or c < 0 or p < 0 or f < 0 then 'negative_nutrient' end,
    case when energy::text in ('NaN','Infinity','-Infinity') or c::text in ('NaN','Infinity','-Infinity') or p::text in ('NaN','Infinity','-Infinity') or f::text in ('NaN','Infinity','-Infinity') then 'nonfinite_nutrient' end,
    case when greatest(c,p,f) > ref * 1.05 then 'nutrient_exceeds_reference_mass' end,
    case when c+p+f > ref * 1.10 then 'macros_exceed_reference_mass' end,
    case when energy > ref * 10 then 'energy_exceeds_reference_mass' end
  ], null);
$$;
revoke all on function public.food_quality_flags(numeric,numeric,numeric,numeric,numeric) from public, anon;
grant execute on function public.food_quality_flags(numeric,numeric,numeric,numeric,numeric) to authenticated, service_role;
alter table public.food_nutrients
  add column if not exists food_kind text not null default 'unknown',
  add column if not exists manufacturer text,
  add column if not exists food_origin text,
  add column if not exists source_url text,
  add column if not exists source_version text,
  add column if not exists source_method text,
  add column if not exists quality_flags text[] generated always as (public.food_quality_flags(serving_g,kcal,carbs,protein,fat)) stored;
update public.food_nutrients set food_kind=case when food_code like 'R:%' then 'raw' else 'processed' end where food_kind='unknown';
update public.food_nutrients set source_url=case when food_kind='raw' then 'https://www.data.go.kr/data/15100065/standard.do' else 'https://www.data.go.kr/data/15100066/standard.do' end where source_url is null;

-- Rank over the complete matching catalogue BEFORE limiting the results.
-- Literal substring search avoids treating user-supplied '%' or '_' as wildcards.
create or replace function public.search_food_catalog(search_text text)
returns setof public.food_nutrients language sql stable security invoker set search_path = '' as $$
  select f.* from public.food_nutrients f
  cross join (select lower(regexp_replace(left(trim(search_text),80),'[[:space:]_·-]+','','g')) as q) s
  where length(s.q)>0 and cardinality(f.quality_flags)=0
    and strpos(lower(regexp_replace(f.food_name,'[[:space:]_·-]+','','g')),s.q)>0
  order by
    case when lower(regexp_replace(f.food_name,'[[:space:]_·-]+','','g'))=s.q then 0
      when starts_with(lower(regexp_replace(f.food_name,'[[:space:]_·-]+','','g')),s.q) then 1 else 2 end,
    case f.food_kind when 'cooked' then 0 when 'processed' then 1 else 2 end,
    length(f.food_name), f.food_name, f.source_updated_at desc nulls last, f.food_code
  limit 30;
$$;
revoke all on function public.search_food_catalog(text) from public, anon;
grant execute on function public.search_food_catalog(text) to authenticated, service_role;
comment on column public.food_nutrients.quality_flags is 'Physical plausibility screen, not laboratory verification. Missing nutrient values remain NULL. Nonempty flags exclude a food from search; source values are retained.';

