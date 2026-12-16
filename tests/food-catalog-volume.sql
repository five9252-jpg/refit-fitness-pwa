do $$
begin
 if cardinality(public.food_volume_quality_flags(100,'ml',500,120,0,0))<>0 then raise exception 'Density assumed for volume'; end if;
 if cardinality(public.food_volume_quality_flags(100,'ml',10,-1,0,0))=0 then raise exception 'Negative volume nutrient accepted'; end if;
 if exists(select 1 from public.search_food_catalog('우유') where reference_unit<>'g') then raise exception 'Volume leaked to legacy client'; end if;
 if not exists(select 1 from public.search_food_catalog_units('초코우유',true) where reference_unit='ml' and serving_g is null) then raise exception 'Volume not searchable'; end if;
 if exists(select 1 from public.search_food_catalog_units('%',true) where strpos(food_name,'%')=0) then raise exception 'Wildcard interpreted'; end if;
 if exists(select 1 from public.food_nutrients where reference_unit='ml' and serving_g is not null) then raise exception 'Volume copied into mass'; end if;
 if has_function_privilege('anon','public.search_food_catalog_units(text,boolean)','EXECUTE') then raise exception 'Anonymous lookup allowed'; end if;
 if not has_function_privilege('authenticated','public.search_food_catalog_units(text,boolean)','EXECUTE') then raise exception 'Authenticated lookup denied'; end if;
end $$;

