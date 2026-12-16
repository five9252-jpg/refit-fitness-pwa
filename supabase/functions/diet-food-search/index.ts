import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return Response.json({ error: 'POST required' }, { status: 405, headers: cors });
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return Response.json({ error: 'Authentication required' }, { status: 401, headers: cors });
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: auth, error: authError } = await client.auth.getUser(token);
  if (authError || !auth.user) return Response.json({ error: 'Invalid session' }, { status: 401, headers: cors });
  const { query = '', supportsVolume = false } = await req.json().catch(() => ({}));
  const q = String(query).trim().slice(0, 80);
  if (q.length < 1) return Response.json({ foods: [] }, { headers: cors });
  const { data: selected, error } = await client.rpc('search_food_catalog_units', { search_text: q, include_volume: supportsVolume === true });
  if (error) return Response.json({ error: 'Food lookup is not configured' }, { status: 503, headers: cors });
  const foods = (selected || []).map(row => {
    const hasServing = Number(row.reference_amount) > 0;
    const scale = hasServing ? 100 / Number(row.reference_amount) : 1;
    // Only show per-100g / per-100ml values when the source provides a valid reference mass.
    const scaled = (value: number | null) => value === null || !hasServing ? null : Number(value) * scale;
    return { code: row.food_code, name: row.food_name, group: row.food_group, serving_g: row.serving_g, kcal: scaled(row.kcal), carbs: scaled(row.carbs), protein: scaled(row.protein), fat: scaled(row.fat), source: row.source_name || 'K-FIND', kind: row.food_kind, manufacturer: row.manufacturer, origin: row.food_origin, source_date: row.source_updated_at, source_version: row.source_version, source_url: row.source_url, method: row.source_method, unit: row.reference_unit, reference_amount: row.reference_amount };
  });
  return Response.json({ foods }, { headers: cors });
});

