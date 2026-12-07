const allowedOrigins = new Set(['https://myfacefit.co.kr', 'https://www.myfacefit.co.kr']);
const json = (body: unknown, status: number, origin: string | null) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': origin && allowedOrigins.has(origin) ? origin : 'https://myfacefit.co.kr',
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    Vary: 'Origin',
  },
});

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('Origin');
  if (origin && !allowedOrigins.has(origin)) return json({ error: 'Origin not allowed' }, 403, origin);
  if (req.method === 'OPTIONS') return json({}, 200, origin);
  if (req.method === 'GET') return json({ ready: Boolean(Deno.env.get('OPENAI_API_KEY')) }, 200, origin);
  if (req.method !== 'POST') return json({ error: 'POST required' }, 405, origin);

  const apiKey = Deno.env.get('OPENAI_API_KEY');
  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!apiKey || !url || !anonKey || !serviceKey) return json({ error: 'Voice transcription is not configured' }, 503, origin);

  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) return json({ error: 'Authentication required' }, 401, origin);
  const auth = await fetch(`${url}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  }).catch(() => null);
  if (!auth?.ok) return json({ error: 'Invalid session' }, 401, origin);
  const user = await auth.json().catch(() => ({}));
  if (typeof user.id !== 'string') return json({ error: 'Invalid session' }, 401, origin);

  const body = await req.formData().catch(() => null);
  const file = body?.get('file');
  if (!(file instanceof File) || file.size < 1000 || file.size > 4_000_000 ||
      !['audio/mp4', 'audio/webm', 'audio/ogg', 'audio/wav', 'audio/mpeg'].includes(file.type.split(';')[0])) {
    return json({ error: 'Supported audio up to 4 MB is required' }, 400, origin);
  }

  const quota = await fetch(`${url}/rest/v1/rpc/consume_voice_transcription_quota`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_user_id: user.id }),
  }).catch(() => null);
  if (!quota?.ok) return json({ error: 'Voice quota check failed' }, 503, origin);
  if (await quota.json() !== true) return json({ error: 'Voice transcription limit reached' }, 429, origin);

  const upstreamBody = new FormData();
  upstreamBody.set('model', 'gpt-transcribe');
  upstreamBody.set('file', file, file.name);
  const upstream = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: upstreamBody,
    signal: AbortSignal.timeout(45000),
  }).catch(() => null);
  if (!upstream?.ok) return json({ error: 'Voice transcription failed' }, 502, origin);
  const result = await upstream.json().catch(() => ({}));
  const text = typeof result.text === 'string' ? result.text.trim().slice(0, 3000) : '';
  return text ? json({ text }, 200, origin) : json({ error: 'No speech recognized' }, 422, origin);
});
