import React, { useState, useMemo } from 'react';
import { Jamaah, AdminUser } from '../types';
import { calculateAge } from '../data/mockData';
import { IdCard, Plus, Edit2, Trash2 } from 'lucide-react';

interface JamaahViewProps {
  jamaahList: Jamaah[];
  currentAdmin: AdminUser | null;
  scopeLabel?: string;
  selectedDesa: string;
  onDesaChange: (val: string) => void;
  selectedKelompok: string;
  onKelompokChange: (val: string) => void;
  desaList: string[];
  kelompokList: string[];
  onAdd: () => void;
  onEdit: (j: Jamaah) => void;
  onDelete: (id: string) => void;
}

export const JamaahView: React.FC<JamaahViewProps> = ({
  jamaahList,
  currentAdmin,
  scopeLabel = 'Daerah Karanganyar Barat',
  selectedDesa,
  onDesaChange,
  selectedKelompok,
  onKelompokChange,
  desaList,
  kelompokList,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');
  const [selectedGender, setSelectedGender] = useState<'Semua' | 'Laki-Laki' | 'Perempuan'>('Semua');

  const isAdmin =
    currentAdmin?.role?.toLowerCase().includes('super') ||
    currentAdmin?.role?.toLowerCase().includes('daerah') ||
    currentAdmin?.role?.toLowerCase() === 'admin';

  const kategoriOptions = [
    'Semua',
    'Caberawit',
    'Pra Remaja',
    'Remaja',
    'Muda-Mudi',
    'Bapak-Bapak',
    'Ibu-Ibu',
  ];

  // Data sesuai filter kelas (Desa & Kelompok sudah terfilter dari App)
  const scopedByKategori = useMemo(() => {
    return jamaahList.filter((item) => {
      if (selectedKategori === 'Semua') return true;
      const target = selectedKategori.toLowerCase();
      return (
        (item.Kelas_Usia || '').toLowerCase() === target ||
        (item.Kelas_Usia || '').toLowerCase().includes(target.replace('-bapak', '').replace('-ibu', ''))
      );
    });
  }, [jamaahList, selectedKategori]);

  // Statistik gender pada cakupan aktif
  const genderStats = useMemo(() => {
    const total = scopedByKategori.length;
    const laki = scopedByKategori.filter((i) => i.Gender === 'Laki-Laki').length;
    const perempuan = scopedByKategori.filter((i) => i.Gender === 'Perempuan').length;
    return {
      total,
      laki,
      perempuan,
      pctLaki: total > 0 ? Math.round((laki / total) * 100) : 0,
      pctPerempuan: total > 0 ? Math.round((perempuan / total) * 100) : 0,
    };
  }, [scopedByKategori]);

  // Daftar akhir setelah filter gender
  const filtered = useMemo(() => {
    if (selectedGender === 'Semua') return scopedByKategori;
    return scopedByKategori.filter((item) => item.Gender === selectedGender);
  }, [scopedByKategori, selectedGender]);

  const colCount = isAdmin ? 9 : 7;

  return (
    <div className="space-y-4 w-full min-w-0 max-w-full">
      {/* Header Judul */}
      <div className="flex flex-row items-center justify-between gap-3 min-w-0">
        <div className="min-w-0">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <IdCard className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="truncate">Database Jamaah &amp; Generus</span>
          </h3>
          <p className="text-xs text-slate-500 truncate">{scopeLabel}</p>
        </div>

        {isAdmin && (
          <button
            onClick={onAdd}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3.5 sm:px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Tambah Jamaah</span>
            <span className="sm:hidden">Tambah</span>
          </button>
        )}
      </div>

      {/* Kartu Ringkasan: Total, Laki-Laki, Perempuan di atas */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 w-full min-w-0">
        <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200/80 shadow-xs min-w-0">
          <div className="text-[11px] font-semibold text-slate-500 truncate">Total</div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{genderStats.total}</div>
          <div className="text-[10px] sm:text-xs text-slate-400 truncate">Jamaah</div>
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

      {/* Satu Baris Filter Horizontal: Kelas, Semua / Laki-Laki / Perempuan, Desa, Kelompok */}
      <div className="bg-white p-2.5 sm:p-3 rounded-xl border border-slate-200/80 shadow-xs w-full min-w-0 max-w-full overflow-x-auto">
        <div className="flex flex-nowrap items-center gap-2 min-w-max">
          <select
            aria-label="Filter Kelas"
            value={selectedKategori}
            onChange={(e) => setSelectedKategori(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-600 focus:outline-hidden shrink-0"
          >
            {kategoriOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === 'Semua' ? 'Semua Kelas' : opt}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg shrink-0">
            {(['Semua', 'Laki-Laki', 'Perempuan'] as const).map((g) => {
              const activeClass =
                g === 'Laki-Laki'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : g === 'Perempuan'
                    ? 'bg-pink-600 text-white shadow-xs'
                    : 'bg-emerald-700 text-white shadow-xs';
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setSelectedGender(g)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedGender === g ? activeClass : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>

          <select
            aria-label="Filter Desa"
            value={selectedDesa}
            onChange={(e) => onDesaChange(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-600 focus:outline-hidden shrink-0"
          >
            <option value="Semua">Semua Desa</option>
            {desaList.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Kelompok"
            value={selectedKelompok}
            onChange={(e) => onKelompokChange(e.target.value)}
            className="bg-slate-50 border border-slate-300 text-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-600 focus:outline-hidden shrink-0"
          >
            <option value="Semua">Semua Kelompok</option>
            {kelompokList.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabel Data Seluruh Jamaah Sesuai Filter */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden w-full min-w-0 max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-3 text-center w-12 whitespace-nowrap">No</th>
                <th className="py-3 px-4 whitespace-nowrap">Nama Lengkap</th>
                <th className="py-3 px-4 whitespace-nowrap">Gender</th>
                <th className="py-3 px-4 whitespace-nowrap">
                  {isAdmin ? 'Tgl Lahir / Usia' : 'Usia'}
                </th>
                <th className="py-3 px-4 whitespace-nowrap">Kategori Usia</th>
                <th className="py-3 px-4 whitespace-nowrap">Kelompok / Desa</th>
                {isAdmin && <th className="py-3 px-4 whitespace-nowrap">Alamat</th>}
                <th className="py-3 px-4 text-center whitespace-nowrap">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={colCount} className="py-8 text-center text-slate-400">
                    Tidak ada data jamaah yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((item, index) => (
                  <tr key={`${item.ID_Jamaah || 'jam'}-${index}`} className="hover:bg-emerald-50/40 transition-colors">
                    <td className="py-3 px-3 text-center text-slate-500 font-semibold tabular-nums whitespace-nowrap">
                      {index + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      <div>{item.Nama_Lengkap}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{item.ID_Jamaah}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          item.Gender === 'Laki-Laki'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-pink-50 text-pink-700'
                        }`}
                      >
                        {item.Gender}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {isAdmin && item.TanggalLahir && <div>{item.TanggalLahir}</div>}
                      <span className="text-xs font-bold text-emerald-700">
                        {item.Usia || (isAdmin ? calculateAge(item.TanggalLahir) : '-')}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                        {item.Kelas_Usia || item.Kelas}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      <span className="font-semibold text-slate-800">{item.Nama_Kelompok}</span>
                      {item.Desa && <span className="text-slate-400 text-xs block">{item.Desa}</span>}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                        {item.Alamat || '-'}
                      </td>
                    )}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          item.Keaktifan === 'Aktif'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {item.Keaktifan || 'Aktif'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onEdit(item)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(item.ID_Jamaah)}
                            className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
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
