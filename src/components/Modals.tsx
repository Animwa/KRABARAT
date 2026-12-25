import React from 'react';
import { PresensiRecord } from '../types';
import { Printer, X } from 'lucide-react';

interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: PresensiRecord[];
}

export const PrintModal: React.FC<PrintModalProps> = ({ isOpen, onClose, records }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:static print:inset-auto print:bg-white print:p-0 print:block">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] flex flex-col print:max-w-none print:max-h-none print:shadow-none print:border-none print:rounded-none print:p-0">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3 shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-700" />
            <h4 className="font-bold text-slate-900">Lembar Kerja &amp; Hasil Rekapitulasi Presensi</h4>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div className="overflow-y-auto p-4 border border-slate-200 rounded-xl space-y-4 bg-white text-slate-900 print:border-none print:p-0">
          <div className="text-center border-b-2 border-slate-800 pb-3 space-y-1">
            <h2 className="text-xl font-black uppercase tracking-wider">
              LEMBAR KERJA &amp; EVALUASI MONITORING WILAYAH
            </h2>
            <h3 className="text-sm font-bold text-emerald-900">
              SISTEM INFORMASI KARANGANYAR BARAT
            </h3>
            <p className="text-xs text-slate-500">
              Laporan Presensi Generus, Caberawit &amp; Evaluasi 29 Karakter Luhur
            </p>
          </div>

          <table className="w-full text-left border-collapse border border-slate-300 text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300">
                <th className="p-2 border border-slate-300 text-center w-8">No</th>
                <th className="p-2 border border-slate-300">Tanggal &amp; Hari</th>
                <th className="p-2 border border-slate-300">Kelompok / Kelas</th>
                <th className="p-2 border border-slate-300">Nama Jamaah</th>
                <th className="p-2 border border-slate-300 text-center">Status</th>
                <th className="p-2 border border-slate-300 text-center">29 Karakter</th>
                <th className="p-2 border border-slate-300">Jurnal / Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, idx) => (
                <tr key={`${r.Tanggal}-${r.Kelompok}-${r.NamaJamaah}-${idx}`} className="border-b border-slate-300">
                  <td className="p-2 border border-slate-300 text-center font-mono">{idx + 1}</td>
                  <td className="p-2 border border-slate-300">{r.Tanggal} ({r.Hari})</td>
                  <td className="p-2 border border-slate-300">{r.Kelompok} - {r.Kelas}</td>
                  <td className="p-2 border border-slate-300 font-bold">{r.NamaJamaah}</td>
                  <td className="p-2 border border-slate-300 text-center font-semibold">{r.StatusPresensi}</td>
                  <td className="p-2 border border-slate-300 text-center">{r.Karakter29 || '-'}</td>
                  <td className="p-2 border border-slate-300">{r.Jurnal || r.Keterangan || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-8 flex justify-between text-xs font-semibold text-slate-700">
            <div className="text-center space-y-12">
              <p>Mengetahui,<br />Ketua Wilayah</p>
              <p className="border-b border-slate-400 pb-1 w-44 mx-auto">( ........................................ )</p>
            </div>
            <div className="text-center space-y-12">
              <p>Karanganyar Barat,<br />Petugas Monitoring</p>
              <p className="border-b border-slate-400 pb-1 w-44 mx-auto">( ........................................ )</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 shrink-0 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl text-xs"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen (Print / PDF)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
