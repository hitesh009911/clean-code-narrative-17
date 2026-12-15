import { createClient } from '@supabase/supabase-js';

// Minimal Vercel function signature (typed locally so no extra dependency is needed).
type Req = { method?: string; headers?: Record<string, string | string[] | undefined> };
type Res = {
  status: (code: number) => Res;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
};

const supabase = createClient(
  process.env.VITE_SUPABASE_URL ?? '',
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''
);

// Lightweight wake-up endpoint: runs a cheap read against Supabase so the
// backend that serves projects is warm. Returns 503 if the database is unreachable.
export default async function handler(req: Req, res: Res) {
  const start = Date.now();
  res.setHeader('Cache-Control', 'no-store');

  // Optional guard for Vercel Cron. If CRON_SECRET is set in Vercel env vars,
  // cron requests carry it automatically; manual curl calls must include it too.
  // If unset, the endpoint stays open (fine for a health check).
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers?.authorization;
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ status: 'unauthorized' });
  }

  const { error } = await supabase.from('projects').select('id').limit(1);
  const latency_ms = Date.now() - start;

  if (error) {
    return res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      latency_ms,
      service: 'clean-code-narrative-17',
      db: 'unreachable',
    });
  }

  return res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    latency_ms,
    service: 'clean-code-narrative-17',
    db: 'ok',
  });
}
