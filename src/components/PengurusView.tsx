import React, { useMemo } from 'react';
import { Pengurus, AdminUser } from '../types';
import { Users, Plus, Edit2, Trash2, Phone, ShieldCheck } from 'lucide-react';

interface PengurusViewProps {
  pengurusList: Pengurus[];
  currentAdmin: AdminUser | null;
  onAdd: () => void;
  onEdit: (p: Pengurus) => void;
  onDelete: (id: string) => void;
}

function normalizeGender(raw?: string): 'Laki-Laki' | 'Perempuan' | '' {
  const lower = (raw || '').trim().toLowerCase();
  if (!lower) return '';
  if (lower === 'l' || lower.startsWith('laki') || lower === 'pria' || lower === 'male') return 'Laki-Laki';
  if (lower === 'p' || lower.startsWith('perempuan') || lower === 'wanita' || lower === 'female') return 'Perempuan';
  return '';
}

export const PengurusView: React.FC<PengurusViewProps> = ({
  pengurusList,
  currentAdmin,
  onAdd,
  onEdit,
  onDelete
}) => {
  const isSuperOrDaerah = currentAdmin?.role?.toLowerCase().includes("super") || 
                          currentAdmin?.role?.toLowerCase().includes("daerah") ||
                          currentAdmin?.role?.toLowerCase() === "admin";

  const genderStats = useMemo(() => {
    const total = pengurusList.length;
    let laki = 0;
    let perempuan = 0;
    for (const item of pengurusList) {
      const g = normalizeGender(item.Gender);
      if (g === 'Laki-Laki') laki += 1;
      else if (g === 'Perempuan') perempuan += 1;
    }
    return {
      total,
      laki,
      perempuan,
      pctLaki: total > 0 ? Math.round((laki / total) * 100) : 0,
      pctPerempuan: total > 0 ? Math.round((perempuan / total) * 100) : 0,
    };
  }, [pengurusList]);

  return (
    <div className="space-y-4 w-full min-w-0 max-w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="truncate">Struktur Pengurus & Pembina Wilayah</span>
          </h3>
          <p className="text-xs text-slate-500">
            Total {genderStats.total} pengurus sesuai filter aktif
          </p>
        </div>

        {isSuperOrDaerah && (
          <button
            onClick={onAdd}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Pengurus</span>
          </button>
        )}
      </div>

      {/* Kartu Ringkasan: Total, Laki-Laki, Perempuan */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full min-w-0">
        <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs min-w-0">
          <div className="text-[11px] font-semibold text-slate-500 truncate">Total</div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{genderStats.total}</div>
          <div className="text-[10px] sm:text-xs text-slate-400 truncate">Pengurus</div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl border border-blue-200/80 shadow-xs min-w-0">
          <div className="text-[11px] font-semibold text-blue-700 truncate">Laki-Laki</div>
          <div className="text-xl sm:text-2xl font-black text-blue-700 mt-1">{genderStats.laki}</div>
          <div className="text-[10px] sm:text-xs text-blue-500/80">{genderStats.pctLaki}%</div>
        </div>

        <div className="bg-white p-3 sm:p-4 rounded-xl border border-pink-200/80 shadow-xs min-w-0">
          <div className="text-[11px] font-semibold text-pink-700 truncate">Perempuan</div>
          <div className="text-xl sm:text-2xl font-black text-pink-700 mt-1">{genderStats.perempuan}</div>
          <div className="text-[10px] sm:text-xs text-pink-500/80">{genderStats.pctPerempuan}%</div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden w-full min-w-0 max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-3 text-center w-12 whitespace-nowrap">No</th>
                <th className="py-3 px-4">Nama Lengkap</th>
                <th className="py-3 px-4">Jabatan</th>
                <th className="py-3 px-4 text-center">Gender</th>
                <th className="py-3 px-4">Wilayah / Desa</th>
                <th className="py-3 px-4">Kelompok</th>
                <th className="py-3 px-4">No. HP / WhatsApp</th>
                <th className="py-3 px-4 text-center">Status</th>
                {isSuperOrDaerah && <th className="py-3 px-4 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pengurusList.length === 0 ? (
                <tr>
                  <td colSpan={isSuperOrDaerah ? 9 : 8} className="py-8 text-center text-slate-400">
                    Tidak ada data pengurus yang sesuai filter.
                  </td>
                </tr>
              ) : (
                pengurusList.map((item, index) => {
                  const gender = normalizeGender(item.Gender);
                  return (
                    <tr key={`${item.ID || 'pgr'}-${index}`} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3 px-3 text-center text-slate-500 font-semibold tabular-nums whitespace-nowrap">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{item.Nama}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{item.Jabatan}</td>
                      <td className="py-3 px-4 text-center">
                        {gender === 'Laki-Laki' ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                            Laki-Laki
                          </span>
                        ) : gender === 'Perempuan' ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-pink-100 text-pink-700">
                            Perempuan
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{item.Desa || "-"}</td>
                      <td className="py-3 px-4 text-slate-600">{item.Kelompok || "-"}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono">
                        {item.NoHP ? (
                          item.NoHP.includes('•') ? (
                            <span className="inline-flex items-center gap-1 text-slate-400">
                              <Phone className="w-3 h-3" />
                              <span>{item.NoHP}</span>
                            </span>
                          ) : (
                            <a
                              href={`https://wa.me/${item.NoHP.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                            >
                              <Phone className="w-3 h-3" />
                              <span>{item.NoHP}</span>
                            </a>
                          )
                        ) : "-"}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          item.Status === "Aktif" 
                            ? "bg-emerald-100 text-emerald-800" 
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {item.Status || "Aktif"}
                        </span>
                      </td>
                      {isSuperOrDaerah && (
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => onEdit(item)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => onDelete(item.ID)}
                              className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
