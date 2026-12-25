import React from 'react';
import { Inventaris, AdminUser } from '../types';
import { Package, Plus, Edit2, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

interface InventarisViewProps {
  inventarisList: Inventaris[];
  currentAdmin: AdminUser | null;
  onAdd: () => void;
  onEdit: (i: Inventaris) => void;
  onDelete: (id: string) => void;
}

export const InventarisView: React.FC<InventarisViewProps> = ({
  inventarisList,
  currentAdmin,
  onAdd,
  onEdit,
  onDelete
}) => {
  const isSuperOrDaerah = currentAdmin?.role?.toLowerCase().includes("super") || 
                          currentAdmin?.role?.toLowerCase().includes("daerah") ||
                          currentAdmin?.role?.toLowerCase() === "admin";

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-600" />
            <span>Data Inventaris Sarana & Prasarana</span>
          </h3>
          <p className="text-xs text-slate-500">
            Total {inventarisList.length} barang sarana prasarana terdata
          </p>
        </div>

        {isSuperOrDaerah && (
          <button
            onClick={onAdd}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Barang</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden w-full min-w-0 max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-3 text-center w-12 whitespace-nowrap">No</th>
                <th className="py-3 px-4">Nama Barang</th>
                <th className="py-3 px-4 text-center">Jumlah</th>
                <th className="py-3 px-4">Kondisi</th>
                <th className="py-3 px-4">Lokasi / Kelompok</th>
                <th className="py-3 px-4">Tanggal Masuk</th>
                <th className="py-3 px-4">Keterangan</th>
                {isSuperOrDaerah && <th className="py-3 px-4 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventarisList.length === 0 ? (
                <tr>
                  <td colSpan={isSuperOrDaerah ? 8 : 7} className="py-8 text-center text-slate-400">
                    Tidak ada data inventaris yang ditemukan.
                  </td>
                </tr>
              ) : (
                inventarisList.map((item, index) => (
                  <tr key={`${item.ID || 'inv'}-${index}`} className="hover:bg-emerald-50/40 transition-colors">
                    <td className="py-3 px-3 text-center text-slate-500 font-semibold tabular-nums whitespace-nowrap">
                      {index + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {item.NamaBarang}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-800">
                      {item.Jumlah} Unit
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.Kondisi === "Baik"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {item.Kondisi === "Baik" ? (
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                        )}
                        <span>{item.Kondisi || "Baik"}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="font-medium text-slate-800">{item.Kelompok}</span>
                      {item.Desa && <span className="text-slate-400 text-xs block">{item.Desa}</span>}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-xs">
                      {item.TanggalMasuk || "-"}
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                      {item.Keterangan || "-"}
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
