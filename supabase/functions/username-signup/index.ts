import { createClient } from 'npm:@supabase/supabase-js@2';

const origins = new Set(['https://myfacefit.co.kr', 'https://five9252-jpg.github.io']);
const usernamePattern = /^[a-z][a-z0-9_]{3,19}$/;
const noticeVersion = '2026-11-05-v8';
function reply(origin: string, status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' } });
}
async function hash(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}
Deno.serve(async request => {
  const origin = request.headers.get('origin') || '';
  if (!origins.has(origin)) return new Response(null, { status: 403 });
  if (request.method === 'OPTIONS') return reply(origin, 200, {});
  if (request.method !== 'POST') return reply(origin, 405, { error: 'method_not_allowed' });
  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) throw Error();
    body = JSON.parse(raw);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw Error();
  } catch { return reply(origin, 400, { error: 'invalid_request' }); }
  const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 40 || /[\u0000-\u001f\u007f]/.test(name)) return reply(origin, 400, { error: 'name_required' });
  const password = typeof body.password === 'string' ? body.password : '';
  const consent = body.consent && typeof body.consent === 'object' && !Array.isArray(body.consent)
    ? body.consent as Record<string, unknown> : {};
  if (!usernamePattern.test(username) || password.length < 8 || password.length > 256 || consent.basic !== true ||
      typeof consent.acceptedAt !== 'string' || !Number.isFinite(Date.parse(consent.acceptedAt))) {
    return reply(origin, 400, { error: 'invalid_request' });
  }
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!url || !serviceKey || !anonKey) return reply(origin, 503, { error: 'unavailable' });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const ip = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
    if (!ip) return reply(origin, 503, { error: 'unavailable' });
    const rateKey = await hash(`${serviceKey}:signup:${ip}`);
    const { data: allowed, error: rateError } = await admin.rpc('allow_username_login', { key_value: rateKey, max_attempts: 10 });
    if (rateError) throw rateError;
    if (!allowed) return reply(origin, 429, { error: 'rate_limited' });
    const email = `pacefit-${username}@example.invalid`;
    const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password,
      email_confirm: true, user_metadata: { pacefit_username: username, pacefit_name: name,
        refit_consent: { version: noticeVersion, basic: true, exercise: consent.exercise === true,
          acceptedAt: consent.acceptedAt } } });
    if (createError) {
      if (/already|duplicate|unique|registered|exists/i.test(createError.message)) return reply(origin, 409, { error: 'username_taken' });
      throw createError;
    }
    const { data: session, error: loginError } = await auth.auth.signInWithPassword({ email, password });
    if (loginError || !session.session) throw loginError || Error('session unavailable');
    return reply(origin, 200, { access_token: session.session.access_token,
      refresh_token: session.session.refresh_token });
  } catch { return reply(origin, 503, { error: 'unavailable' }); }
});
