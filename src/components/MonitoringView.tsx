import React, { useState } from 'react';
import { PresensiRecord } from '../types';
import { Calendar, Filter, Printer, CheckCircle, Clock, XCircle } from 'lucide-react';

interface MonitoringViewProps {
  presensiList: PresensiRecord[];
  onOpenPrintModal: (records: PresensiRecord[]) => void;
}

export const MonitoringView: React.FC<MonitoringViewProps> = ({
  presensiList,
  onOpenPrintModal
}) => {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [filterKelas, setFilterKelas] = useState<string>('Semua');

  const filtered = presensiList.filter(item => {
    if (startDate && item.Tanggal < startDate) return false;
    if (endDate && item.Tanggal > endDate) return false;
    if (filterKelas !== 'Semua' && !item.Kelompok?.toLowerCase().includes(filterKelas.toLowerCase())) return false;
    return true;
  });

  const total = filtered.length;
  const hadir = filtered.filter(i => i.StatusPresensi === 'Hadir').length;
  const izin = filtered.filter(i => i.StatusPresensi === 'Izin').length;
  const alfa = filtered.filter(i => i.StatusPresensi === 'Alfa').length;
  const rateHadir = total > 0 ? Math.round((hadir / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Tingkat Kehadiran</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">{rateHadir}%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Rasio kehadiran jamaah</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Hadir</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">{hadir}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Siswa/jamaah hadir</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Izin / Sakit</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-700 mt-2">{izin}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Dengan pemberitahuan</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Alfa</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-700 mt-2">{alfa}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Tanpa keterangan</div>
        </div>
      </div>

      {/* Filter and Action Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Dari"
              className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-700"
            />
            <span className="text-slate-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="Sampai"
              className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs text-slate-700"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1 text-xs font-medium text-slate-700"
            >
              <option value="Semua">Semua Kategori</option>
              <option value="Caberawit">Caberawit</option>
              <option value="ASAD">PERSINAS ASAD</option>
              <option value="Pra Remaja">Pra Remaja</option>
              <option value="Remaja">Remaja</option>
              <option value="Muda-Mudi">Muda-Mudi</option>
              <option value="Bapak">Bapak-Bapak</option>
              <option value="Ibu">Ibu-Ibu</option>
            </select>
          </div>

          {(startDate || endDate || filterKelas !== 'Semua') && (
            <button
              onClick={() => { setStartDate(''); setEndDate(''); setFilterKelas('Semua'); }}
              className="text-xs text-rose-600 hover:underline font-semibold"
            >
              Reset Filter
            </button>
          )}
        </div>

        <button
          onClick={() => onOpenPrintModal(filtered)}
          className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Lembar Kerja Monitoring</span>
        </button>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden w-full min-w-0 max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-4">Tanggal & Hari</th>
                <th className="py-3 px-4">Kelompok / Kelas</th>
                <th className="py-3 px-4">Nama Jamaah</th>
                <th className="py-3 px-4 text-center">Kehadiran</th>
                <th className="py-3 px-4 text-center">29 Karakter</th>
                <th className="py-3 px-4">Jenis Kegiatan / Jurnal</th>
                <th className="py-3 px-4">Admin Input</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Belum ada riwayat presensi yang terekam pada periode ini.
                  </td>
                </tr>
              ) : (
                filtered.map((r, i) => (
                  <tr key={`${r.Tanggal}-${r.Kelompok}-${r.NamaJamaah}-${i}`} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <div>{r.Tanggal}</div>
                      <span className="text-[10px] text-slate-400">{r.Hari}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div className="font-semibold">{r.Kelompok}</div>
                      <span className="text-[10px] text-slate-500">{r.Kelas}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {r.NamaJamaah}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        r.StatusPresensi === 'Hadir'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.StatusPresensi === 'Izin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {r.StatusPresensi}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs font-bold ${
                        r.Karakter29 === 'Sudah' ? 'text-emerald-700' : 'text-slate-400'
                      }`}>
                        {r.Karakter29 || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate text-xs">
                      <div>{r.JenisKegiatan || 'KBM Rutin'}</div>
                      <span className="text-[10px] text-slate-400 italic">
                        {r.Jurnal || r.MateriCaberawit || r.Keterangan || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-xs font-medium">
                      {r.Admin ? r.Admin : '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
