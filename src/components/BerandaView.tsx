import React from 'react';
import { Kegiatan, AdminUser } from '../types';
import { Calendar, Clock, MapPin, User, Plus, Edit2, Trash2, CheckCircle2 } from 'lucide-react';

interface BerandaViewProps {
  kegiatanList: Kegiatan[];
  currentAdmin: AdminUser | null;
  onAddKegiatan: () => void;
  onEditKegiatan: (k: Kegiatan) => void;
  onDeleteKegiatan: (id: string) => void;
}

export const BerandaView: React.FC<BerandaViewProps> = ({
  kegiatanList,
  currentAdmin,
  onAddKegiatan,
  onEditKegiatan,
  onDeleteKegiatan
}) => {
  const isSuperOrDaerah = currentAdmin?.role?.toLowerCase().includes("super") || 
                          currentAdmin?.role?.toLowerCase().includes("daerah") ||
                          currentAdmin?.role?.toLowerCase() === "admin";

  return (
    <div className="space-y-6">
      {/* Hero Welcome Box */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-teal-800 to-emerald-950 text-white p-6 md:p-8 shadow-sm border border-emerald-700/40">
        <div className="relative z-10 max-w-3xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-700/60 border border-emerald-500/30 text-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
            <span>Pusat Kendali Informasi Karanganyar Barat</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            Agenda Kegiatan & Pembinaan Terpadu
          </h2>
          <p className="text-sm md:text-base text-emerald-100/90 leading-relaxed">
            Kelola jadwal pengajian, presensi jamaah (Caberawit, ASAD, Generus, Orang Tua), pendataan inventaris, serta monitoring kehadiran kelompok binaan secara terpusat.
          </p>
        </div>

        {/* Decorative ambient elements */}
        <div className="absolute -right-8 -bottom-8 w-56 h-56 rounded-full bg-emerald-600/15 blur-2xl pointer-events-none" />
      </div>

      {/* Action header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <span>Jadwal Kegiatan Wilayah</span>
          </h3>
          <p className="text-xs text-slate-500">Daftar agenda pengajian dan koordinasi mendatang</p>
        </div>

        {isSuperOrDaerah && (
          <button
            onClick={onAddKegiatan}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kegiatan</span>
          </button>
        )}
      </div>

      {/* Agenda Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kegiatanList.length === 0 ? (
          <div className="col-span-full py-12 text-center bg-white rounded-xl border border-slate-200 text-slate-400">
            Belum ada agenda kegiatan yang tercatat.
          </div>
        ) : (
          kegiatanList.map((keg, index) => (
            <div
              key={`${keg.ID || 'keg'}-${index}`}
              className="bg-white rounded-xl border border-slate-200/90 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/60">
                    {keg.Hari || "Ahad"}, {keg.Tanggal}
                  </span>
                  <span className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-sm font-semibold">
                    {keg.ID}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 text-base leading-snug">
                  {keg.Kegiatan || keg.Nama_Kegiatan}
                </h4>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{keg.Jam || "Waktu belum ditentukan"}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="font-medium text-slate-800">{keg.Pemateri || "Pemateri belum diatur"}</span>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-slate-600 line-clamp-2">{keg.Keterangan || "Tempat belum ditentukan"}</span>
                  </div>
                </div>
              </div>

              {isSuperOrDaerah && (
                <div className="pt-4 mt-4 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    onClick={() => onEditKegiatan(keg)}
                    className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Ubah Kegiatan"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteKegiatan(keg.ID)}
                    className="p-1.5 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Hapus Kegiatan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
