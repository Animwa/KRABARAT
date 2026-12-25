import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const DEFAULT_DESA = ['Banjarharjo', 'Kaling', 'Karangmojo', 'Jaten'];

interface CrudModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'kegiatan' | 'pengurus' | 'inventaris' | 'jamaah';
  initialData?: any;
  desaList?: string[];
  kelompokList?: string[];
  onSave: (type: string, data: any) => void;
}

export const CrudModal: React.FC<CrudModalProps> = ({
  isOpen,
  onClose,
  type,
  initialData,
  desaList = [],
  kelompokList = [],
  onSave
}) => {
  const [formData, setFormData] = useState<any>({});
  const desaOptions = desaList.length > 0 ? desaList : DEFAULT_DESA;
  const defaultDesa = desaOptions[0] || 'Banjarharjo';

  useEffect(() => {
    if (initialData) {
      setFormData({ ...initialData });
    } else {
      if (type === 'kegiatan') {
        setFormData({
          ID: 'ACT-' + Date.now().toString().slice(-4),
          Kegiatan: '',
          Tanggal: new Date().toISOString().split('T')[0],
          Hari: 'Ahad',
          Jam: '19:30 - Selesai',
          Pemateri: '',
          Keterangan: '',
          Status: 'Aktif'
        });
      } else if (type === 'pengurus') {
        setFormData({
          ID: 'PGR-' + Date.now().toString().slice(-4),
          Nama: '',
          Jabatan: 'Pengurus',
          Gender: 'Laki-Laki',
          NoHP: '',
          Status: 'Aktif',
          Kelompok: kelompokList[0] || 'Kelompok 1',
          Desa: defaultDesa
        });
      } else if (type === 'inventaris') {
        setFormData({
          ID: 'INV-' + Date.now().toString().slice(-4),
          NamaBarang: '',
          Jumlah: 1,
          Kondisi: 'Baik',
          TanggalMasuk: new Date().toISOString().split('T')[0],
          Keterangan: '',
          Kelompok: kelompokList[0] || 'Kelompok 1',
          Desa: defaultDesa
        });
      } else if (type === 'jamaah') {
        setFormData({
          ID_Jamaah: 'JAM-' + Date.now().toString().slice(-4),
          Nama_Lengkap: '',
          TanggalLahir: '2015-01-01',
          Gender: 'Laki-Laki',
          Kelas_Usia: 'Caberawit',
          Kelas: 'Caberawit A',
          Nama_Kelompok: kelompokList[0] || 'Kelompok 1',
          Desa: defaultDesa,
          Alamat: '',
          Keaktifan: 'Aktif'
        });
      }
    }
  }, [type, initialData, isOpen, defaultDesa, kelompokList]);

  if (!isOpen) return null;

  const handleChange = (field: string, val: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(type, formData);
    onClose();
  };

  const title = initialData ? `Edit Data ${type.toUpperCase()}` : `Tambah ${type.toUpperCase()} Baru`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h4 className="font-bold text-slate-900 capitalize">{title}</h4>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {type === 'kegiatan' && (
            <>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Kegiatan</label>
                <input
                  type="text"
                  required
                  value={formData.Kegiatan || formData.Nama_Kegiatan || ''}
                  onChange={(e) => handleChange('Kegiatan', e.target.value)}
                  placeholder="Contoh: Pengajian Rutin Generus"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={formData.Tanggal || ''}
                    onChange={(e) => handleChange('Tanggal', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hari</label>
                  <input
                    type="text"
                    value={formData.Hari || ''}
                    onChange={(e) => handleChange('Hari', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Waktu / Jam</label>
                <input
                  type="text"
                  value={formData.Jam || ''}
                  onChange={(e) => handleChange('Jam', e.target.value)}
                  placeholder="19:30 - Selesai"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Pemateri</label>
                <input
                  type="text"
                  value={formData.Pemateri || ''}
                  onChange={(e) => handleChange('Pemateri', e.target.value)}
                  placeholder="Nama Ustadz / Pembina"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Tempat / Keterangan</label>
                <input
                  type="text"
                  value={formData.Keterangan || ''}
                  onChange={(e) => handleChange('Keterangan', e.target.value)}
                  placeholder="Lokasi masjid atau tempat acara"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>
            </>
          )}

          {type === 'pengurus' && (
            <>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.Nama || ''}
                  onChange={(e) => handleChange('Nama', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Jabatan</label>
                <input
                  type="text"
                  required
                  value={formData.Jabatan || ''}
                  onChange={(e) => handleChange('Jabatan', e.target.value)}
                  placeholder="Ketua, Sekretaris, Pembina Generus..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Desa</label>
                  <select
                    value={formData.Desa || defaultDesa}
                    onChange={(e) => handleChange('Desa', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    {Array.from(new Set([...desaOptions, ...(formData.Desa ? [formData.Desa] : [])])).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kelompok</label>
                  <input
                    type="text"
                    list="crud-kelompok-options"
                    value={formData.Kelompok || ''}
                    onChange={(e) => handleChange('Kelompok', e.target.value)}
                    placeholder="Kelompok 1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">No. HP / WhatsApp</label>
                <input
                  type="text"
                  value={formData.NoHP || ''}
                  onChange={(e) => handleChange('NoHP', e.target.value)}
                  placeholder="081234567890"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Jenis Kelamin</label>
                  <select
                    value={formData.Gender || ''}
                    onChange={(e) => handleChange('Gender', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="">Belum Diisi</option>
                    <option value="Laki-Laki">Laki-Laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Status</label>
                  <select
                    value={formData.Status || 'Aktif'}
                    onChange={(e) => handleChange('Status', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {type === 'inventaris' && (
            <>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Barang / Sarana</label>
                <input
                  type="text"
                  required
                  value={formData.NamaBarang || ''}
                  onChange={(e) => handleChange('NamaBarang', e.target.value)}
                  placeholder="Sound System, Matras, Proyektor..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Jumlah Unit</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.Jumlah || 1}
                    onChange={(e) => handleChange('Jumlah', Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kondisi</label>
                  <select
                    value={formData.Kondisi || 'Baik'}
                    onChange={(e) => handleChange('Kondisi', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="Baik">Baik</option>
                    <option value="Rusak Ringan">Rusak Ringan</option>
                    <option value="Rusak Berat">Rusak Berat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Desa</label>
                  <select
                    value={formData.Desa || defaultDesa}
                    onChange={(e) => handleChange('Desa', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    {Array.from(new Set([...desaOptions, ...(formData.Desa ? [formData.Desa] : [])])).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kelompok</label>
                  <input
                    type="text"
                    list="crud-kelompok-options"
                    value={formData.Kelompok || ''}
                    onChange={(e) => handleChange('Kelompok', e.target.value)}
                    placeholder="Kelompok 1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Keterangan Tambahan</label>
                <textarea
                  rows={2}
                  value={formData.Keterangan || ''}
                  onChange={(e) => handleChange('Keterangan', e.target.value)}
                  placeholder="Lokasi penyimpanan atau rincian aset"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>
            </>
          )}

          {type === 'jamaah' && (
            <>
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.Nama_Lengkap || ''}
                  onChange={(e) => handleChange('Nama_Lengkap', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Tanggal Lahir</label>
                  <input
                    type="date"
                    required
                    value={formData.TanggalLahir || ''}
                    onChange={(e) => handleChange('TanggalLahir', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Jenis Kelamin</label>
                  <select
                    value={formData.Gender || 'Laki-Laki'}
                    onChange={(e) => handleChange('Gender', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="Laki-Laki">Laki-Laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kategori Usia</label>
                  <select
                    value={formData.Kelas_Usia || 'Caberawit'}
                    onChange={(e) => handleChange('Kelas_Usia', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    <option value="Caberawit">Caberawit</option>
                    <option value="Pra Remaja">Pra Remaja</option>
                    <option value="Remaja">Remaja</option>
                    <option value="Muda-Mudi">Muda-Mudi</option>
                    <option value="Bapak-Bapak">Bapak-Bapak</option>
                    <option value="Ibu-Ibu">Ibu-Ibu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Sub-Kelas / Jenjang</label>
                  <input
                    type="text"
                    value={formData.Kelas || 'Umum'}
                    onChange={(e) => handleChange('Kelas', e.target.value)}
                    placeholder="Caberawit A / Umum"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Desa</label>
                  <select
                    value={formData.Desa || defaultDesa}
                    onChange={(e) => handleChange('Desa', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  >
                    {Array.from(new Set([...desaOptions, ...(formData.Desa ? [formData.Desa] : [])])).map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kelompok</label>
                  <input
                    type="text"
                    list="crud-kelompok-options"
                    value={formData.Nama_Kelompok || ''}
                    onChange={(e) => handleChange('Nama_Kelompok', e.target.value)}
                    placeholder="Kelompok 1"
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  value={formData.Alamat || ''}
                  onChange={(e) => handleChange('Alamat', e.target.value)}
                  placeholder="RT / RW, Dukuh, Kelurahan"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-100 rounded-xl"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Data</span>
            </button>
          </div>
          {kelompokList.length > 0 && (
            <datalist id="crud-kelompok-options">
              {kelompokList.map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          )}
        </form>
      </div>
    </div>
  );
};
