interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown> | string;
}

interface VercelRes {
  status(code: number): VercelRes;
  json(payload: unknown): void;
  setHeader(name: string, value: string): void;
}

const ALLOWED_ENTITIES = new Set(['kegiatan', 'pengurus', 'inventaris', 'jamaah', 'presensi']);
const ALLOWED_DELETE_ENTITIES = new Set(['kegiatan', 'pengurus', 'inventaris', 'jamaah']);

const SHEET_MAP: Record<string, string> = {
  kegiatan: 'Kegiatan',
  pengurus: 'Pengurus',
  inventaris: 'Inventaris',
  jamaah: 'Master_Jamaah',
};

const SAVE_ACTION_MAP: Record<string, string> = {
  kegiatan: 'save_kegiatan',
  pengurus: 'save_pengurus',
  inventaris: 'save_inventaris',
  jamaah: 'save_jamaah',
};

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

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.status(405).json({ success: false, message: 'Metode tidak didukung.' });
    return;
  }

  if (!isAllowedOrigin(req.headers)) {
    res.status(403).json({ success: false, message: 'Origin tidak diizinkan.' });
    return;
  }

  const baseUrl = process.env.APPS_SCRIPT_URL?.trim();
  const secret = process.env.APPS_SCRIPT_SECRET?.trim() || '';
  if (!baseUrl) {
    res.status(500).json({ success: false, message: 'APPS_SCRIPT_URL belum dikonfigurasi di Vercel.' });
    return;
  }

  const authHeader = firstHeader(req.headers.authorization);
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Autentikasi diperlukan.' });
    return;
  }

  const token = authHeader.slice(7).trim();
  const body = parseBody(req.body);
  const operation = String(body.operation || '');
  const entity = String(body.entity || '');

  if (!ALLOWED_ENTITIES.has(entity)) {
    res.status(400).json({ success: false, message: 'Entitas tidak valid.' });
    return;
  }

  // Otorisasi role, sanitasi, formula-injection escaping, & UPSERT dieksekusi di Google Apps Script
  let payload: Record<string, unknown>;
  if (operation === 'upsert' && SAVE_ACTION_MAP[entity] && body.data && typeof body.data === 'object') {
    payload = { action: SAVE_ACTION_MAP[entity], token, data: body.data };
  } else if (operation === 'batch' && entity === 'presensi' && Array.isArray(body.records)) {
    payload = { action: 'save_presensi_batch', token, records: body.records.slice(0, 500) };
  } else if (operation === 'delete' && ALLOWED_DELETE_ENTITIES.has(entity) && body.id) {
    payload = { action: 'delete_row', token, sheetName: SHEET_MAP[entity], id: String(body.id).trim() };
  } else {
    res.status(400).json({ success: false, message: 'Operasi tidak valid.' });
    return;
  }

  if (secret) payload.proxySecret = secret;

  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const text = await response.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    res.status(502).json({ success: false, message: 'Respons Google Apps Script tidak valid.' });
    return;
  }

  const statusCode =
    response.ok && data.success
      ? 200
      : !response.ok
        ? 502
        : data.code === 'UNAUTHORIZED'
          ? 401
          : data.code === 'FORBIDDEN'
            ? 403
            : 400;
  res.status(statusCode).json(data);
}
