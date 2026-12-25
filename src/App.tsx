import React, { useState, useCallback, useEffect } from 'react';
import type {
  AdminUser,
  MasterKelompok,
  Kegiatan,
  Pengurus,
  Inventaris,
  Jamaah,
  PresensiRecord,
  SessionRole,
} from './types';
import { HeaderNav } from './components/HeaderNav';
import { BerandaView } from './components/BerandaView';
import { PengurusView } from './components/PengurusView';
import { InventarisView } from './components/InventarisView';
import { JamaahView } from './components/JamaahView';
import { PresensiView } from './components/PresensiView';
import { MonitoringView } from './components/MonitoringView';
import { PrintModal } from './components/Modals';
import { CrudModal } from './components/CrudModal';
import { PinGate } from './components/PinGate';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

interface ApiDataResponse {
  success?: boolean;
  role?: SessionRole;
  data?: {
    master_kelompok?: MasterKelompok[];
    kegiatan?: Kegiatan[];
    pengurus?: Pengurus[];
    inventaris?: Inventaris[];
    jamaah?: Jamaah[];
    presensi?: PresensiRecord[];
  };
}

export default function App() {
  // Status tema (gelap / terang)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('kb_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('kb_theme', theme);
    } catch {
      // Abaikan jika storage diblokir
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Status sesi (token hanya disimpan di memori React)
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [sessionRole, setSessionRole] = useState<SessionRole | null>(null);

  // Navigasi & Filter
  const [activeTab, setActiveTab] = useState<string>('beranda');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [selectedDesa, setSelectedDesa] = useState<string>('Semua');
  const [selectedKelompok, setSelectedKelompok] = useState<string>('Semua');

  // Data dari server (sudah terfilter/ter-masking sesuai peran)
  const [masterKelompokList, setMasterKelompokList] = useState<MasterKelompok[]>([]);
  const [kegiatanList, setKegiatanList] = useState<Kegiatan[]>([]);
  const [pengurusList, setPengurusList] = useState<Pengurus[]>([]);
  const [inventarisList, setInventarisList] = useState<Inventaris[]>([]);
  const [jamaahList, setJamaahList] = useState<Jamaah[]>([]);
  const [presensiList, setPresensiList] = useState<PresensiRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Modal & Notifikasi
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printRecords, setPrintRecords] = useState<PresensiRecord[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [crudModalConfig, setCrudModalConfig] = useState<{
    isOpen: boolean;
    type: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah';
    data?: Kegiatan | Pengurus | Inventaris | Jamaah;
  }>({
    isOpen: false,
    type: 'kegiatan',
  });
  const [deleteTarget, setDeleteTarget] = useState<{
    entity: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah';
    id: string;
  } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  const fetchProtectedData = useCallback(async (token: string) => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/data', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setSessionToken(null);
        setSessionRole(null);
        showToast('error', 'Sesi berakhir. Silakan masukkan PIN kembali.');
        return;
      }
      const payload = (await res.json()) as ApiDataResponse;
      if (payload.success && payload.data) {
        setMasterKelompokList(payload.data.master_kelompok || []);
        setKegiatanList(payload.data.kegiatan || []);
        setPengurusList(payload.data.pengurus || []);
        setInventarisList(payload.data.inventaris || []);
        setJamaahList(payload.data.jamaah || []);
        setPresensiList(payload.data.presensi || []);
        if (payload.role) setSessionRole(payload.role);
      }
    } catch {
      showToast('error', 'Gagal memuat data dari server.');
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  const handleAuthenticated = useCallback((token: string, role: SessionRole) => {
    setSessionToken(token);
    setSessionRole(role);
    setActiveTab('beranda');
    void fetchProtectedData(token);
    showToast(
      'success',
      role === 'admin'
        ? 'Masuk sebagai Admin.'
        : role === 'operator'
          ? 'Masuk sebagai Operator.'
          : 'Berhasil masuk.'
    );
  }, [fetchProtectedData, showToast]);

  const handleLogout = useCallback(async () => {
    const token = sessionToken;
    setSessionToken(null);
    setSessionRole(null);
    setActiveTab('beranda');
    setKegiatanList([]);
    setPengurusList([]);
    setInventarisList([]);
    setJamaahList([]);
    setPresensiList([]);
    setMasterKelompokList([]);
    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Sesi lokal di memori sudah dibersihkan
      }
    }
  }, [sessionToken]);

  const currentAdmin: AdminUser | null =
    sessionRole === 'admin'
      ? { userId: 'ADM-SESSION', nama: 'Admin', username: 'admin', role: 'admin' }
      : null;

  const callMutate = async (body: Record<string, unknown>): Promise<boolean> => {
    const canOperatorSavePresensi =
      sessionRole === 'operator' && body.operation === 'batch' && body.entity === 'presensi';
    if (!sessionToken || (sessionRole !== 'admin' && !canOperatorSavePresensi)) {
      showToast('error', 'Perubahan tidak diizinkan.');
      return false;
    }
    try {
      const res = await fetch('/api/mutate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(body),
      });
      const payload = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !payload.success) {
        showToast('error', payload.message || 'Gagal menyimpan perubahan.');
        return false;
      }
      await fetchProtectedData(sessionToken);
      showToast('success', payload.message || 'Perubahan tersimpan.');
      return true;
    } catch {
      showToast('error', 'Koneksi server gagal.');
      return false;
    }
  };

  const handleDesaChange = (nextDesa: string) => {
    setSelectedDesa(nextDesa);
    setSelectedKelompok('Semua');
  };

  const handleOpenAddCrud = (type: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah') => {
    setCrudModalConfig({ isOpen: true, type, data: undefined });
  };

  const handleOpenEditCrud = (
    type: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah',
    data: Kegiatan | Pengurus | Inventaris | Jamaah
  ) => {
    setCrudModalConfig({ isOpen: true, type, data });
  };

  const handleSaveCrud = (type: string, data: Record<string, unknown>) => {
    void callMutate({ operation: 'upsert', entity: type, data });
  };

  const handleDeleteEntity = (entity: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah', id: string) => {
    setDeleteTarget({ entity, id });
  };

  const confirmDeleteEntity = () => {
    if (!deleteTarget) return;
    const { entity, id } = deleteTarget;
    setDeleteTarget(null);
    void callMutate({ operation: 'delete', entity, id });
  };

  const handleSavePresensiBatch = async (newRecords: PresensiRecord[]): Promise<boolean> => {
    return callMutate({
      operation: 'batch',
      entity: 'presensi',
      records: newRecords,
    });
  };

  // Gerbang 1 kolom PIN di layar depan (tidak menampilkan petunjuk PIN)
  if (!sessionToken || !sessionRole) {
    return (
      <PinGate
        mode="fullscreen"
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const desaList = Array.from(
    new Set(masterKelompokList.map((k) => (k.Nama_Desa || '').trim()).filter(Boolean))
  );
  const kelompokList = Array.from(
    new Set(
      masterKelompokList
        .filter((k) => selectedDesa === 'Semua' || (k.Nama_Desa || '').trim() === selectedDesa)
        .map((k) => (k.Nama_Kelompok || '').trim())
        .filter(Boolean)
    )
  );

  const filteredPengurus = pengurusList.filter((item) => {
    if (selectedDesa !== 'Semua' && item.Desa !== selectedDesa) return false;
    if (selectedKelompok !== 'Semua' && item.Kelompok !== selectedKelompok) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.trim().toLowerCase();
      return (
        (item.Nama || '').toLowerCase().includes(q) ||
        (item.Jabatan || '').toLowerCase().includes(q) ||
        (item.Desa || '').toLowerCase().includes(q) ||
        (item.Kelompok || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredInventaris = inventarisList.filter((item) => {
    if (selectedDesa !== 'Semua' && item.Desa !== selectedDesa) return false;
    if (selectedKelompok !== 'Semua' && item.Kelompok !== selectedKelompok) return false;
    if (globalSearch) {
      const q = globalSearch.toLowerCase();
      return item.NamaBarang.toLowerCase().includes(q) || item.Kondisi.toLowerCase().includes(q);
    }
    return true;
  });

  const desaByKelompokMap = new Map<string, string>();
  masterKelompokList.forEach((k) => {
    const dName = (k.Nama_Desa || '').trim();
    const kName = (k.Nama_Kelompok || '').trim().toLowerCase();
    const kId = (k.ID_Kelompok || '').trim().toLowerCase();
    if (dName && kName) desaByKelompokMap.set(kName, dName);
    if (dName && kId) desaByKelompokMap.set(kId, dName);
  });

  const allKelompokList = Array.from(
    new Set(masterKelompokList.map((k) => (k.Nama_Kelompok || '').trim()).filter(Boolean))
  );

  const enrichedJamaah = jamaahList.map((j) => {
    if (j.Desa) return j;
    const resolved =
      desaByKelompokMap.get((j.ID_Kelompok || '').trim().toLowerCase()) ||
      desaByKelompokMap.get((j.Nama_Kelompok || '').trim().toLowerCase()) ||
      '';
    return resolved ? { ...j, Desa: resolved } : j;
  });

  const filteredJamaah = enrichedJamaah.filter((item) => {
    if (selectedDesa !== 'Semua' && item.Desa !== selectedDesa) return false;
    if (selectedKelompok !== 'Semua' && item.Nama_Kelompok !== selectedKelompok) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.trim().toLowerCase();
      return (
        (item.Nama_Lengkap || '').toLowerCase().includes(q) ||
        (item.Kelas_Usia || '').toLowerCase().includes(q) ||
        (item.Kelas || '').toLowerCase().includes(q) ||
        (item.Nama_Kelompok || '').toLowerCase().includes(q) ||
        (item.Desa || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredPresensi = presensiList.filter((item) => {
    const itemDesa =
      item.Desa ||
      desaByKelompokMap.get((item.Nama_Kelompok || '').trim().toLowerCase()) ||
      desaByKelompokMap.get((item.Kelompok || '').trim().toLowerCase()) ||
      '';
    const itemKel = item.Nama_Kelompok || item.Kelompok || '';
    if (selectedDesa !== 'Semua' && itemDesa && itemDesa !== selectedDesa) return false;
    if (selectedKelompok !== 'Semua' && itemKel !== selectedKelompok && item.Kelompok !== selectedKelompok) return false;
    if (globalSearch.trim()) {
      const q = globalSearch.trim().toLowerCase();
      return (
        (item.NamaJamaah || '').toLowerCase().includes(q) ||
        (item.Kelompok || '').toLowerCase().includes(q) ||
        (item.Nama_Kelompok || '').toLowerCase().includes(q) ||
        (item.Kelas || '').toLowerCase().includes(q) ||
        (item.JenisKegiatan || '').toLowerCase().includes(q) ||
        itemDesa.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const scopeLabel =
    selectedKelompok !== 'Semua'
      ? `Kelompok ${selectedKelompok}`
      : selectedDesa !== 'Semua'
        ? `Desa ${selectedDesa}`
        : 'Daerah Karanganyar Barat';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-100 flex flex-col font-sans text-slate-800 antialiased selection:bg-emerald-200">
      <HeaderNav
        sessionRole={sessionRole}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={() => { void handleLogout(); }}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        globalSearch={globalSearch}
        onSearchChange={setGlobalSearch}
        selectedDesa={selectedDesa}
        onDesaChange={handleDesaChange}
        selectedKelompok={selectedKelompok}
        onKelompokChange={setSelectedKelompok}
        desaList={desaList}
        kelompokList={kelompokList}
      />

      {toast && (
        <div className="fixed bottom-20 right-4 left-4 sm:left-auto z-50 sm:max-w-xs print:hidden">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-900 text-emerald-50 border-emerald-700'
                : 'bg-rose-800 text-rose-50 border-rose-600'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-200 shrink-0" />
            )}
            <span className="flex-1 min-w-0 truncate">{toast.text}</span>
            <button onClick={() => setToast(null)} className="ml-1 opacity-75 hover:opacity-100 shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className={`flex-1 max-w-7xl w-full min-w-0 mx-auto p-3 sm:p-6 lg:p-8 space-y-6 ${printModalOpen ? 'print:hidden' : ''}`}>
        {loadingData && (
          <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2">
            Menyinkronkan data...
          </div>
        )}

        {activeTab === 'beranda' && (
          <BerandaView
            kegiatanList={kegiatanList}
            currentAdmin={currentAdmin}
            onAddKegiatan={() => handleOpenAddCrud('kegiatan')}
            onEditKegiatan={(k) => handleOpenEditCrud('kegiatan', k)}
            onDeleteKegiatan={(id) => handleDeleteEntity('kegiatan', id)}
          />
        )}

        {activeTab === 'pengurus' && (
          <PengurusView
            pengurusList={filteredPengurus}
            currentAdmin={currentAdmin}
            onAdd={() => handleOpenAddCrud('pengurus')}
            onEdit={(p) => handleOpenEditCrud('pengurus', p)}
            onDelete={(id) => handleDeleteEntity('pengurus', id)}
          />
        )}

        {activeTab === 'inventaris' && (
          <InventarisView
            inventarisList={filteredInventaris}
            currentAdmin={currentAdmin}
            onAdd={() => handleOpenAddCrud('inventaris')}
            onEdit={(i) => handleOpenEditCrud('inventaris', i)}
            onDelete={(id) => handleDeleteEntity('inventaris', id)}
          />
        )}

        {activeTab === 'jamaah' && (
          <JamaahView
            jamaahList={filteredJamaah}
            currentAdmin={currentAdmin}
            scopeLabel={scopeLabel}
            selectedDesa={selectedDesa}
            onDesaChange={handleDesaChange}
            selectedKelompok={selectedKelompok}
            onKelompokChange={setSelectedKelompok}
            desaList={desaList}
            kelompokList={kelompokList}
            onAdd={() => handleOpenAddCrud('jamaah')}
            onEdit={(j) => handleOpenEditCrud('jamaah', j)}
            onDelete={(id) => handleDeleteEntity('jamaah', id)}
          />
        )}

        {activeTab === 'presensi' && sessionRole !== 'access' && (
          <PresensiView
            jamaahList={enrichedJamaah}
            currentAdmin={currentAdmin}
            canSavePresensi={sessionRole === 'admin' || sessionRole === 'operator'}
            onSaveBatch={handleSavePresensiBatch}
          />
        )}

        {activeTab === 'monitoring' && (
          <MonitoringView
            presensiList={filteredPresensi}
            onOpenPrintModal={(records) => {
              setPrintRecords(records);
              setPrintModalOpen(true);
            }}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 w-full print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex justify-center items-center">
          <p>© 2026 Sistem Informasi Karanganyar Barat</p>
        </div>
      </footer>

      <PrintModal
        isOpen={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        records={printRecords}
      />

      <CrudModal
        isOpen={crudModalConfig.isOpen}
        type={crudModalConfig.type}
        initialData={crudModalConfig.data}
        desaList={desaList}
        kelompokList={allKelompokList}
        onClose={() => setCrudModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onSave={handleSaveCrud}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-sm">Konfirmasi Hapus Data</h4>
              <p className="text-xs text-slate-600">
                Yakin ingin menghapus data <span className="font-semibold capitalize">{deleteTarget.entity}</span> ini? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteEntity}
                className="px-4 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
