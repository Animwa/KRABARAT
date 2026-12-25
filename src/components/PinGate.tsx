import React, { useState, useEffect } from 'react';
import { ArrowRight, X, AlertCircle, Sun, Moon } from 'lucide-react';
import type { SessionRole } from '../types';

interface PinGateProps {
  mode: 'fullscreen' | 'modal';
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onClose?: () => void;
  onAuthenticated: (token: string, role: SessionRole) => void;
}

export const PinGate: React.FC<PinGateProps> = ({
  mode,
  theme = 'light',
  onToggleTheme,
  onClose,
  onAuthenticated,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldown > 0 || submitting) return;
    const trimmed = pin.trim();
    if (!trimmed) {
      setError('PIN wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: trimmed }),
      });
      const payload = (await res.json()) as {
        success?: boolean;
        token?: string;
        role?: SessionRole;
        message?: string;
        retryAfterSeconds?: number;
      };

      if (res.ok && payload.success && payload.token && payload.role) {
        setPin('');
        onAuthenticated(payload.token, payload.role);
        return;
      }

      if (res.status === 429 && payload.retryAfterSeconds) {
        setCooldown(payload.retryAfterSeconds);
      }
      setError(payload.message || 'PIN tidak valid');
      setPin('');
    } catch {
      setError('Tidak dapat terhubung ke server.');
    } finally {
      setSubmitting(false);
    }
  };

  const card = (
    <div className="bg-white rounded-2xl max-w-sm w-full p-6 sm:p-7 shadow-2xl border border-slate-200/80 space-y-5 relative">
      {mode === 'modal' && onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}

      <div className="text-center space-y-2.5">
        <img
          src="/logo.webp"
          alt="Logo Karanganyar Barat"
          width={64}
          height={64}
          loading="eager"
          decoding="async"
          className="w-16 h-16 mx-auto rounded-2xl object-cover shadow-md border border-emerald-600/30"
        />
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            {mode === 'modal' ? 'Masukkan PIN' : 'Karanganyar Barat'}
          </h2>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleVerifySubmit} className="space-y-4">
        <div>
          <label
            htmlFor="gate-pin-input"
            className="block text-center text-xs font-bold text-slate-600 uppercase tracking-wider mb-2"
          >
            Masukkan PIN
          </label>
          <input
            id="gate-pin-input"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            required
            disabled={cooldown > 0 || submitting}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN"
            className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3.5 text-center text-lg font-bold tracking-[0.35em] text-slate-900 placeholder:tracking-normal placeholder:font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 focus:outline-hidden disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={cooldown > 0 || submitting}
          className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 active:scale-[0.99] disabled:bg-slate-400 text-white text-sm font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <span>
            {cooldown > 0
              ? cooldown >= 3600
                ? `Diblokir ${Math.floor(cooldown / 3600)}j ${Math.floor((cooldown % 3600) / 60)}m`
                : cooldown >= 60
                  ? `Diblokir ${Math.floor(cooldown / 60)}m ${cooldown % 60}d`
                  : `Tunggu ${cooldown} dtk`
              : submitting
                ? 'Memeriksa...'
                : 'Masuk'}
          </span>
          {cooldown === 0 && !submitting && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );

  if (mode === 'modal') {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4">
        {card}
      </div>
    );
  }

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 flex flex-col items-center justify-center p-4">
      {onToggleTheme && (
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Ubah ke Tema Terang' : 'Ubah ke Tema Gelap'}
          aria-label={theme === 'dark' ? 'Ubah ke Tema Terang' : 'Ubah ke Tema Gelap'}
          className="fixed top-4 right-4 bg-white/10 hover:bg-white/20 text-amber-300 p-2.5 rounded-xl border border-white/20 backdrop-blur-xs transition-all"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      )}
      {card}
    </div>
  );
};
