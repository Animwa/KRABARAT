interface VercelReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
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

export default async function handler(req: VercelReq, res: VercelRes) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.status(405).json({ success: false, message: 'Metode tidak didukung.' });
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
  const payload: Record<string, unknown> = { action: 'get_all_data', token };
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

  if (!response.ok || !data.success) {
    const status = !response.ok ? 502 : data.code === 'FORBIDDEN' ? 403 : 401;
    res.status(status).json({ success: false, message: String(data.message || 'Sesi tidak valid atau berakhir.') });
    return;
  }

  const role = data.role === 'admin' ? 'admin' : data.role === 'operator' ? 'operator' : 'access';
  res.status(200).json({
    success: true,
    role,
    data: {
      master_kelompok: Array.isArray(data.master_kelompok) ? data.master_kelompok : [],
      kegiatan: Array.isArray(data.kegiatan) ? data.kegiatan : [],
      pengurus: Array.isArray(data.pengurus) ? data.pengurus : [],
      inventaris: Array.isArray(data.inventaris) ? data.inventaris : [],
      jamaah: Array.isArray(data.jamaah) ? data.jamaah : [],
      presensi: Array.isArray(data.presensi) ? data.presensi : [],
    },
  });
}
