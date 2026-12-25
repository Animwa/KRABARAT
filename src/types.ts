export type SessionRole = 'access' | 'operator' | 'admin';

export interface AdminUser {
  userId: string;
  nama: string;
  username: string;
  role: SessionRole | 'Super Admin' | 'Admin Daerah' | 'Admin Desa' | 'Admin Kelompok' | string;
  scopeDesa?: string;
  scopeKelompok?: string;
}

export interface MasterKelompok {
  ID_Kelompok: string;
  Nama_Desa: string;
  Nama_Kelompok: string;
}

export interface Kegiatan {
  ID: string;
  Kegiatan: string;
  Nama_Kegiatan?: string;
  Tanggal: string;
  Hari: string;
  Jam: string;
  Pemateri: string;
  Keterangan: string;
  Status?: string;
}

export interface Pengurus {
  ID: string;
  Nama: string;
  Jabatan: string;
  Gender?: 'Laki-Laki' | 'Perempuan' | string;
  NoHP: string;
  Status: string;
  Kelompok: string;
  Desa: string;
}

export interface Inventaris {
  ID: string;
  NamaBarang: string;
  Jumlah: number;
  Kondisi: 'Baik' | 'Rusak' | string;
  TanggalMasuk: string;
  Keterangan: string;
  Kelompok: string;
  Desa: string;
}

export interface Jamaah {
  ID_Jamaah: string;
  Nama_Lengkap: string;
  TanggalLahir: string;
  Usia?: string;
  Gender: 'Laki-Laki' | 'Perempuan' | string;
  Kelas_Usia: string;
  Kelas: string;
  ID_Kelompok?: string;
  Nama_Kelompok: string;
  Desa?: string;
  Alamat: string;
  Keaktifan: 'Aktif' | 'Non-Aktif' | string;
}

export interface PresensiRecord {
  Timestamp?: string;
  Tanggal: string;
  Hari: string;
  Kelompok: string;
  Kelas: string;
  NamaJamaah: string;
  StatusPresensi: 'Hadir' | 'Izin' | 'Alfa' | string;
  Keterangan?: string;
  Karakter29?: 'Sudah' | 'Belum' | string;
  JenisKegiatan?: string;
  Pemateri?: string;
  Jurnal?: string;
  MateriCaberawit?: string;
  Kendala?: string;
  Admin?: string;
  Nama_Kelompok?: string;
  Desa?: string;
}
