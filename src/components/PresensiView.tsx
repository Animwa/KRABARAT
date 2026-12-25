import React, { useState, useEffect } from 'react';
import { Jamaah, AdminUser, PresensiRecord } from '../types';
import { CheckSquare, Save, Shield, CheckCircle2 } from 'lucide-react';

interface PresensiViewProps {
  jamaahList: Jamaah[];
  currentAdmin: AdminUser | null;
  canSavePresensi?: boolean;
  onSaveBatch: (records: PresensiRecord[]) => Promise<boolean>;
}

export const PresensiView: React.FC<PresensiViewProps> = ({
  jamaahList,
  currentAdmin,
  canSavePresensi,
  onSaveBatch
}) => {
  const canSave = canSavePresensi ?? Boolean(currentAdmin);
  const actorLabel = currentAdmin ? currentAdmin.nama : canSave ? 'Operator' : 'Akses Baca';
  const [tanggal, setTanggal] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [hari, setHari] = useState<string>('Sabtu');
  const [activeKelompok, setActiveKelompok] = useState<string>('Caberawit');
  const [caberawitSubClass, setCaberawitSubClass] = useState<string>('Caberawit A');
  const [jenisKegiatan, setJenisKegiatan] = useState<string>('KBM Rutin Generus');
  const [pemateri, setPemateri] = useState<string>('');
  const [materiCaberawit, setMateriCaberawit] = useState<string>('');
  const [jurnal, setJurnal] = useState<string>('');
  const [kendala, setKendala] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Dynamic state for each row
  const [presensiRows, setPresensiRows] = useState<{
    [nama: string]: {
      status: "Hadir" | "Izin" | "Alfa";
      karakter29: "Sudah" | "Belum";
      keterangan: string;
    }
  }>({});

  const daysIndo = ["Ahad", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

  useEffect(() => {
    if (tanggal) {
      const d = new Date(tanggal);
      if (!isNaN(d.getTime())) {
        setHari(daysIndo[d.getDay()]);
      }
    }
  }, [tanggal]);

  const kelompokTabs = [
    { id: 'ASAD', label: 'PERSINAS ASAD' },
    { id: 'Caberawit', label: 'Caberawit (Usia Dini)' },
    { id: 'Pra Remaja', label: 'Pra Remaja' },
    { id: 'Remaja', label: 'Remaja' },
    { id: 'Muda-Mudi', label: 'Muda-Mudi' },
    { id: 'Bapak-Bapak', label: 'Bapak-Bapak' },
    { id: 'Ibu-Ibu', label: 'Ibu-Ibu' },
  ];

  // Filter jamaah based on the active kelompok/class
  const filteredJamaah = jamaahList.filter(j => {
    if (activeKelompok === 'ASAD') {
      // In ASAD, typically generus (Caberawit, Pra Remaja, Remaja, Muda-Mudi)
      return true;
    }
    if (activeKelompok === 'Caberawit') {
      return j.Kelas_Usia?.toLowerCase().includes('caberawit');
    }
    if (activeKelompok === 'Pra Remaja') {
      return j.Kelas_Usia?.toLowerCase().includes('pra remaja');
    }
    if (activeKelompok === 'Remaja') {
      return j.Kelas_Usia?.toLowerCase().includes('remaja') && !j.Kelas_Usia?.toLowerCase().includes('pra');
    }
    if (activeKelompok === 'Muda-Mudi') {
      return j.Kelas_Usia?.toLowerCase().includes('muda');
    }
    if (activeKelompok === 'Bapak-Bapak') {
      return j.Kelas_Usia?.toLowerCase().includes('bapak');
    }
    if (activeKelompok === 'Ibu-Ibu') {
      return j.Kelas_Usia?.toLowerCase().includes('ibu');
    }
    return true;
  });

  const getRowKey = (j: Jamaah) =>
    j.ID_Jamaah || `${j.Nama_Kelompok || 'klp'}-${j.Nama_Lengkap}`;

  const handleStatusChange = (rowKey: string, status: "Hadir" | "Izin" | "Alfa") => {
    setPresensiRows(prev => ({
      ...prev,
      [rowKey]: {
        status,
        karakter29: prev[rowKey]?.karakter29 || "Belum",
        keterangan: prev[rowKey]?.keterangan || ""
      }
    }));
  };

  const handleKarakterChange = (rowKey: string, checked: boolean) => {
    setPresensiRows(prev => ({
      ...prev,
      [rowKey]: {
        status: prev[rowKey]?.status || "Hadir",
        karakter29: checked ? "Sudah" : "Belum",
        keterangan: prev[rowKey]?.keterangan || ""
      }
    }));
  };

  const handleSetAll = (status: "Hadir" | "Izin") => {
    const updated: typeof presensiRows = {};
    filteredJamaah.forEach(j => {
      updated[getRowKey(j)] = {
        status,
        karakter29: status === "Hadir" ? "Sudah" : "Belum",
        keterangan: ""
      };
    });
    setPresensiRows(prev => ({ ...prev, ...updated }));
  };

  const handleSave = async () => {
    if (!canSave || filteredJamaah.length === 0) {
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    const records: PresensiRecord[] = filteredJamaah.map(j => {
      const rowKey = getRowKey(j);
      const row = presensiRows[rowKey] || {
        status: "Hadir",
        karakter29: "Sudah",
        keterangan: ""
      };

      return {
        Tanggal: tanggal,
        Hari: hari,
        Kelompok: activeKelompok,
        Kelas: activeKelompok === 'Caberawit' ? caberawitSubClass : (j.Kelas || activeKelompok),
        NamaJamaah: j.Nama_Lengkap,
        StatusPresensi: row.status,
        Keterangan: row.keterangan,
        Karakter29: row.karakter29,
        JenisKegiatan: jenisKegiatan,
        Pemateri: pemateri,
        Jurnal: jurnal,
        MateriCaberawit: activeKelompok === 'Caberawit' ? materiCaberawit : '',
        Kendala: kendala,
        Admin: actorLabel,
        Nama_Kelompok: j.Nama_Kelompok || '-',
        Desa: j.Desa || '-'
      };
    });

    const success = await onSaveBatch(records);
    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Banner Info */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-6 h-6 text-emerald-600" />
              <span>Input Presensi Terpadu & Jurnal KBM</span>
            </h3>
            <p className="text-xs text-slate-500">
              Dilengkapi perlindungan anti-duplikasi (UPSERT), pencatatan 29 Karakter Luhur, dan status kehadiran.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Petugas:</span>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-700" />
              <span>{actorLabel}</span>
            </span>
          </div>
        </div>

        {/* Form Meta Kegiatan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Tanggal Kegiatan</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium text-slate-800 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Hari</label>
            <input
              type="text"
              value={hari}
              readOnly
              className="w-full bg-slate-100 border border-slate-200 rounded-lg p-2 font-semibold text-slate-700"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Jenis Kegiatan</label>
            <input
              type="text"
              value={jenisKegiatan}
              onChange={(e) => setJenisKegiatan(e.target.value)}
              placeholder="Contoh: KBM Rutin, ASAD, Pengajian"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium text-slate-800 focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Guru / Pemateri</label>
            <input
              type="text"
              value={pemateri}
              onChange={(e) => setPemateri(e.target.value)}
              placeholder="Nama Ustadz / Guru Pembina"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium text-slate-800 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Detailed KBM Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
          {activeKelompok === 'Caberawit' ? (
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Materi Kurikulum Caberawit</label>
              <input
                type="text"
                value={materiCaberawit}
                onChange={(e) => setMateriCaberawit(e.target.value)}
                placeholder="Contoh: Tilawati Jilid 2 Hal 15, Hafalan Doa Makan"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Jurnal / Materi Taklim</label>
              <input
                type="text"
                value={jurnal}
                onChange={(e) => setJurnal(e.target.value)}
                placeholder="Ringkasan surat, hadits, atau tema materi"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Catatan / Kendala KBM</label>
            <input
              type="text"
              value={kendala}
              onChange={(e) => setKendala(e.target.value)}
              placeholder="Catatan perkembangan atau kendala yang dihadapi"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-slate-800 focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Kelompok Tabs */}
      <div className="space-y-3 w-full min-w-0 max-w-full">
        <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-200">
          {kelompokTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveKelompok(tab.id)}
              className={`px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeKelompok === tab.id
                  ? 'bg-emerald-800 text-amber-300 shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-class for Caberawit */}
        {activeKelompok === 'Caberawit' && (
          <div className="flex flex-wrap items-center gap-2 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100 text-xs">
            <span className="font-bold text-emerald-900">Jenjang Caberawit:</span>
            {['Caberawit A', 'Caberawit B', 'Caberawit C', 'Caberawit D', 'Paud/TK'].map(sub => (
              <button
                key={sub}
                onClick={() => setCaberawitSubClass(sub)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  caberawitSubClass === sub
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Attendance Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700">Set Massal:</span>
          <button
            onClick={() => handleSetAll("Hadir")}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold transition-colors"
          >
            Semua Hadir
          </button>
          <button
            onClick={() => handleSetAll("Izin")}
            className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition-colors"
          >
            Semua Izin
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-medium">
            {filteredJamaah.length} Jamaah dalam kelompok ini
          </span>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Presensi berhasil disimpan tanpa duplikasi.</span>
        </div>
      )}

      {/* Jamaah Attendance Rows */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden w-full min-w-0 max-w-full">
        <div className="overflow-x-auto w-full max-w-full">
          <table className="w-full text-left border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <th className="py-3 px-4 w-12 text-center">No</th>
                <th className="py-3 px-4">Nama Jamaah</th>
                <th className="py-3 px-4">Kelompok</th>
                <th className="py-3 px-4 text-center">Kehadiran</th>
                <th className="py-3 px-4 text-center">29 Karakter</th>
                <th className="py-3 px-4">Catatan Khusus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJamaah.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Tidak ada data jamaah pada kelompok ini. Tambahkan jamaah di tab "Data Jamaah".
                  </td>
                </tr>
              ) : (
                filteredJamaah.map((j, idx) => {
                  const rowKey = getRowKey(j);
                  const currentStatus = presensiRows[rowKey]?.status || "Hadir";
                  const current29 = presensiRows[rowKey]?.karakter29 || "Sudah";
                  const currentKet = presensiRows[rowKey]?.keterangan || "";

                  return (
                    <tr key={`${rowKey}-${idx}`} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 text-center font-mono text-slate-400 text-xs">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div>{j.Nama_Lengkap}</div>
                        <span className="text-[10px] text-slate-400">{j.Kelas_Usia} • {j.Gender}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 text-xs">
                        {j.Nama_Kelompok}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(rowKey, "Hadir")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === "Hadir"
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            Hadir
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(rowKey, "Izin")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === "Izin"
                                ? "bg-amber-500 text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            Izin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(rowKey, "Alfa")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                              currentStatus === "Alfa"
                                ? "bg-rose-600 text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            Alfa
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <label className="inline-flex items-center cursor-pointer gap-1.5">
                          <input
                            type="checkbox"
                            checked={current29 === "Sudah"}
                            onChange={(e) => handleKarakterChange(rowKey, e.target.checked)}
                            className="w-4 h-4 text-emerald-600 rounded-sm border-slate-300 focus:ring-emerald-500"
                          />
                          <span className={`text-[11px] font-bold ${
                            current29 === "Sudah" ? "text-emerald-700" : "text-slate-400"
                          }`}>
                            {current29}
                          </span>
                        </label>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={currentKet}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPresensiRows(prev => ({
                              ...prev,
                              [rowKey]: {
                                status: prev[rowKey]?.status || "Hadir",
                                karakter29: prev[rowKey]?.karakter29 || "Sudah",
                                keterangan: val
                              }
                            }));
                          }}
                          placeholder="Keterangan izin / sakit..."
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tombol Simpan Presensi Batch Melayang di Pojok Kanan Bawah */}
      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || !canSave}
        className={`fixed bottom-5 right-5 z-40 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-xl transition-all border ${
          !canSave
            ? 'bg-slate-300 text-slate-500 border-slate-300 cursor-not-allowed'
            : isSaving
              ? 'bg-emerald-600 text-white border-emerald-500 opacity-90 cursor-wait'
              : 'bg-emerald-700 hover:bg-emerald-800 text-white border-emerald-500/40 active:scale-95'
        }`}
      >
        <Save className="w-4 h-4" />
        <span>{isSaving ? 'Menyimpan...' : 'Simpan Presensi Batch'}</span>
      </button>
    </div>
  );
};
