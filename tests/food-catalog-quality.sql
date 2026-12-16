-- Read-only regression assertions against the deployed catalogue/functions.
do $$
begin
  if cardinality(public.food_quality_flags(100,209,1.7,20,293.9))=0 then raise exception 'Impossible fat accepted'; end if;
  if cardinality(public.food_quality_flags(100,921,0,0,100))<>0 then raise exception 'Valid source oil rejected'; end if;
  if cardinality(public.food_quality_flags(100,100,null,2,null))<>0 then raise exception 'Missing nutrients treated as errors'; end if;
  if cardinality(public.food_quality_flags(100,100,-1,2,3))=0 then raise exception 'Negative nutrient accepted'; end if;
  if cardinality(public.food_quality_flags(null,100,1,2,3))=0 then raise exception 'Unknown reference accepted'; end if;
  if exists(select 1 from public.search_food_catalog('가다랑어') where food_code='R:R211-059014029-5928') then raise exception 'Quarantine leaked'; end if;
  if exists(select 1 from public.search_food_catalog('%') where strpos(food_name,'%')=0) then raise exception 'Wildcard interpreted'; end if;
  if (select food_name from public.search_food_catalog('현미 밥') limit 1) is distinct from '현미밥' then raise exception 'Exact normalized match not ranked first'; end if;
  if (select kcal / serving_g * 150 from public.search_food_catalog('현미밥') limit 1) <> 258 then raise exception 'Serving conversion failed'; end if;
  if has_function_privilege('anon','public.search_food_catalog(text)','EXECUTE') then raise exception 'Anonymous RPC access'; end if;
  if not has_function_privilege('authenticated','public.search_food_catalog(text)','EXECUTE') then raise exception 'Signed-in lookup unavailable'; end if;
end $$;

