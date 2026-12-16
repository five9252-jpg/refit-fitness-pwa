-- Explicit source units. A millilitre is never assumed to weigh one gram.
alter table public.food_nutrients add column if not exists reference_amount numeric,
  add column if not exists reference_unit text not null default 'g';
update public.food_nutrients set reference_amount=serving_g where reference_amount is null;
alter table public.food_nutrients add constraint food_reference_unit_valid check(reference_unit in ('g','ml'));
alter table public.food_nutrients add constraint food_reference_mass_consistent check
  ((reference_unit='g' and serving_g is not distinct from reference_amount) or (reference_unit='ml' and serving_g is null));
create or replace function public.food_volume_quality_flags(ref numeric, unit text, energy numeric,c numeric,p numeric,f numeric)
returns text[] language sql immutable security invoker set search_path='' as $$
 select case when unit='g' then public.food_quality_flags(ref,energy,c,p,f)
 else array_remove(array[
 case when ref is null or ref<=0 or ref::text in ('NaN','Infinity','-Infinity') then 'invalid_reference_volume' end,
 case when energy<0 or c<0 or p<0 or f<0 then 'negative_nutrient' end,
 case when energy::text in ('NaN','Infinity','-Infinity') or c::text in ('NaN','Infinity','-Infinity') or p::text in ('NaN','Infinity','-Infinity') or f::text in ('NaN','Infinity','-Infinity') then 'nonfinite_nutrient' end
 ],null) end;
$$;
revoke all on function public.food_volume_quality_flags(numeric,text,numeric,numeric,numeric,numeric) from public,anon;
grant execute on function public.food_volume_quality_flags(numeric,text,numeric,numeric,numeric,numeric) to authenticated,service_role;
alter table public.food_nutrients drop column quality_flags;
alter table public.food_nutrients add column quality_flags text[] generated always as
 (public.food_volume_quality_flags(reference_amount,reference_unit,kcal,carbs,protein,fat)) stored;

-- Older sync jobs cannot replace a newer, dated official snapshot.
create or replace function public.guard_food_catalog_update() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if TG_OP='UPDATE' and OLD.source_version is not null and
   (NEW.source_updated_at is null or NEW.source_updated_at<OLD.source_updated_at
    or (NEW.source_version is null and NEW.source_updated_at=OLD.source_updated_at)) then return OLD; end if;
 if NEW.reference_unit='g' then NEW.reference_amount:=NEW.serving_g; end if;
 return NEW;
end;
$$;
revoke all on function public.guard_food_catalog_update() from public,anon,authenticated;
create trigger food_catalog_source_guard before insert or update on public.food_nutrients
 for each row execute function public.guard_food_catalog_update();

alter table public.food_nutrients add column search_name text generated always as
 (lower(regexp_replace(food_name,'[[:space:]_·-]+','','g'))) stored;
create index food_nutrients_search_name_trgm on public.food_nutrients using gin(search_name extensions.gin_trgm_ops);
create or replace function public.search_food_catalog_units(search_text text,include_volume boolean default false)
returns setof public.food_nutrients language sql stable security invoker set search_path='' as $$
 select f.* from public.food_nutrients f
 cross join(select lower(regexp_replace(left(trim(search_text),80),'[[:space:]_·-]+','','g')) q) s
 where length(s.q)>0 and cardinality(f.quality_flags)=0 and (include_volume or f.reference_unit='g')
 and f.search_name like '%'||replace(replace(replace(s.q,'\','\\'),'%','\%'),'_','\_')||'%' escape '\'
 order by case when f.search_name=s.q then 0 when starts_with(f.search_name,s.q) then 1 else 2 end,
 case f.food_kind when 'cooked' then 0 when 'processed' then 1 else 2 end,
 length(f.food_name),f.food_name,f.source_updated_at desc nulls last,f.food_code limit 30;
$$;
revoke all on function public.search_food_catalog_units(text,boolean) from public,anon;
grant execute on function public.search_food_catalog_units(text,boolean) to authenticated,service_role;
create or replace function public.search_food_catalog(search_text text)
returns setof public.food_nutrients language sql stable security invoker set search_path='' as $$
 select * from public.search_food_catalog_units(search_text,false);
$$;

