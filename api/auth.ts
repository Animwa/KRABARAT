interface VercelReq {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status(code: number): VercelRes;
  json(payload: unknown): void;
  setHeader(name: string, value: string): void;
}

function firstHeader(value: string | string[] | undefined): string {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value) && value[0]) return value[0].trim();
  return '';
}

function parseBody(body: VercelReq['body']): Record<string, unknown> {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return body;
}

function getClientIp(headers: VercelReq['headers']): string {
  const fwd = firstHeader(headers['x-forwarded-for']);
  if (fwd) return fwd.split(',')[0].trim();
  return firstHeader(headers['x-real-ip']) || 'unknown';
}

function isAllowedOrigin(headers: VercelReq['headers']): boolean {
  const origin = firstHeader(headers.origin);
  if (!origin) return true;
  if (firstHeader(headers['sec-fetch-site']).toLowerCase() === 'same-origin') return true;

  let originHost = '';
  let originHostname = '';
  try {
    const parsed = new URL(origin);
    originHost = parsed.host.toLowerCase();
    originHostname = parsed.hostname.toLowerCase();
  } catch {
    return false;
  }

  const allowed = new Set<string>();
  const host = firstHeader(headers.host);
  if (host) allowed.add(host.toLowerCase());

  const fwdHost = firstHeader(headers['x-forwarded-host']);
  if (fwdHost) {
    fwdHost.split(',').forEach((h) => {
      const cleaned = h.trim().toLowerCase();
      if (cleaned) allowed.add(cleaned);
    });
  }

  for (const envUrl of [process.env.APP_URL, process.env.VERCEL_URL]) {
    const cleaned = envUrl?.trim();
    if (!cleaned) continue;
    try {
      const u = cleaned.includes('://') ? new URL(cleaned) : new URL(`https://${cleaned}`);
      allowed.add(u.host.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }

  const extras = process.env.ALLOWED_ORIGINS?.trim();
  if (extras) {
    extras.split(',').forEach((entry) => {
      const cleaned = entry.trim();
      if (!cleaned) return;
      try {
        allowed.add(new URL(cleaned).host.toLowerCase());
      } catch {
        allowed.add(cleaned.toLowerCase());
      }
    });
  }

  if (allowed.has(originHost)) return true;
  if (originHostname === 'localhost' || originHostname === '127.0.0.1') {
    for (const h of allowed) {
      if (h.startsWith('localhost') || h.startsWith('127.0.0.1')) return true;
    }
  }
  return false;
}

function resolveAction(req: VercelReq): string {
  const q = req.query?.action;
  const fromQuery = Array.isArray(q) ? q[0] : q;
  if (fromQuery) return fromQuery.trim().toLowerCase();
  const path = (req.url || '').split('?')[0];
  const segments = path.split('/').filter(Boolean);
  const last = segments[segments.length - 1] || '';
  if (last === 'verify' || last === 'logout' || last === 'status') return last;
  return '';
}

async function forwardToAppsScript(body: Record<string, unknown>): Promise<{
  ok: boolean;
  status: number;
  data: Record<string, unknown>;
}> {
  const baseUrl = process.env.APPS_SCRIPT_URL?.trim();
  const secret = process.env.APPS_SCRIPT_SECRET?.trim() || '';
  if (!baseUrl) {
    return {
      ok: false,
      status: 500,
      data: { success: false, message: 'APPS_SCRIPT_URL belum dikonfigurasi di Vercel.' },
    };
  }

  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(secret ? { ...body, proxySecret: secret } : body),
  });

  const text = await response.text();
  try {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    return { ok: response.ok, status: response.status, data: parsed };
  } catch {
    return {
      ok: false,
      status: 502,
      data: { success: false, message: 'Respons Google Apps Script tidak valid.' },
    };
  }
}

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const action = resolveAction(req);

  if (req.method === 'GET' && action === 'status') {
    const hasProxy = Boolean(process.env.APPS_SCRIPT_URL?.trim());
    res.status(200).json({ success: true, configured: hasProxy, validator: 'apps-script' });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Metode tidak didukung.' });
    return;
  }

  if (!isAllowedOrigin(req.headers)) {
    res.status(403).json({ success: false, message: 'Origin tidak diizinkan.' });
    return;
  }

  // 100% validasi PIN dilakukan oleh Google Apps Script (bukan di Vercel)
  if (action === 'verify') {
    const body = parseBody(req.body);
    const pin = String(body.pin ?? '').trim();
    if (!pin) {
      res.status(400).json({ success: false, message: 'PIN wajib diisi.' });
      return;
    }

    const upstream = await forwardToAppsScript({
      action: 'verify_pin',
      pin,
      clientIp: getClientIp(req.headers),
    });

    const data = upstream.data;
    if (
      upstream.ok &&
      data.success &&
      (data.role === 'admin' || data.role === 'operator' || data.role === 'access') &&
      typeof data.token === 'string'
    ) {
      res.status(200).json({
        success: true,
        token: data.token,
        role: data.role,
        expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      });
      return;
    }

    if (data.code === 'RATE_LIMITED' || upstream.status === 429) {
      res.status(429).json({
        success: false,
        message: String(data.message || 'Terlalu banyak percobaan.'),
        retryAfterSeconds: data.retryAfterSeconds,
      });
      return;
    }

    if (upstream.status >= 500) {
      res.status(upstream.status).json({
        success: false,
        message: String(data.message || 'Koneksi ke Google Apps Script gagal.'),
      });
      return;
    }

    res.status(401).json({ success: false, message: 'PIN tidak valid' });
    return;
  }

  if (action === 'logout') {
    const authHeader = firstHeader(req.headers.authorization);
    if (authHeader.startsWith('Bearer ')) {
      await forwardToAppsScript({
        action: 'logout',
        token: authHeader.slice(7).trim(),
      });
    }
    res.status(200).json({ success: true, message: 'Sesi diakhiri.' });
    return;
  }

  res.status(400).json({ success: false, message: 'Aksi auth tidak valid.' });
}
