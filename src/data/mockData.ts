import { MasterKelompok, Kegiatan, Pengurus, Inventaris, Jamaah, PresensiRecord } from '../types';

export const INITIAL_MASTER_KELOMPOK: MasterKelompok[] = [
  { ID_Kelompok: "KLP-01", Nama_Desa: "Banjarharjo", Nama_Kelompok: "Kelompok 1" },
  { ID_Kelompok: "KLP-02", Nama_Desa: "Banjarharjo", Nama_Kelompok: "Kelompok 2" },
  { ID_Kelompok: "KLP-03", Nama_Desa: "Banjarharjo", Nama_Kelompok: "Kelompok 3" },
  { ID_Kelompok: "KLP-04", Nama_Desa: "Banjarharjo", Nama_Kelompok: "Kelompok 4" },
  { ID_Kelompok: "KLP-05", Nama_Desa: "Kaling", Nama_Kelompok: "Kaling Barat" },
  { ID_Kelompok: "KLP-06", Nama_Desa: "Kaling", Nama_Kelompok: "Kaling Timur" },
  { ID_Kelompok: "KLP-07", Nama_Desa: "Kaling", Nama_Kelompok: "Kaling Tengah" },
  { ID_Kelompok: "KLP-08", Nama_Desa: "Kaling", Nama_Kelompok: "Kaling Selatan" },
  { ID_Kelompok: "KLP-09", Nama_Desa: "Karangmojo", Nama_Kelompok: "Karangmojo 1" },
  { ID_Kelompok: "KLP-10", Nama_Desa: "Karangmojo", Nama_Kelompok: "Karangmojo 2" },
  { ID_Kelompok: "KLP-11", Nama_Desa: "Karangmojo", Nama_Kelompok: "Karangmojo 3" },
  { ID_Kelompok: "KLP-12", Nama_Desa: "Karangmojo", Nama_Kelompok: "Karangmojo 4" },
  { ID_Kelompok: "KLP-13", Nama_Desa: "Jaten", Nama_Kelompok: "Jaten Krajan" },
  { ID_Kelompok: "KLP-14", Nama_Desa: "Jaten", Nama_Kelompok: "Jaten Asri" },
  { ID_Kelompok: "KLP-15", Nama_Desa: "Jaten", Nama_Kelompok: "Jaten Permai" },
  { ID_Kelompok: "KLP-16", Nama_Desa: "Jaten", Nama_Kelompok: "Jaten Indah" }
];

export const INITIAL_KEGIATAN: Kegiatan[] = [
  {
    ID: "ACT-001",
    Kegiatan: "Kajian Rutin Malam Ahad & Pembinaan Generus",
    Tanggal: "2026-09-20",
    Hari: "Ahad",
    Jam: "19:30 - Selesai",
    Pemateri: "Ust. H. Bambang Sugianto",
    Keterangan: "Masjid Baitul Muttaqin Banjarharjo",
    Status: "Aktif"
  },
  {
    ID: "ACT-002",
    Kegiatan: "Latihan & Evaluasi ASAD Wilayah Barat",
    Tanggal: "2026-09-21",
    Hari: "Senin",
    Jam: "16:00 - 17:30",
    Pemateri: "Dewan Pendekar Cabang",
    Keterangan: "Gedung Olahraga Serbaguna Kaling",
    Status: "Aktif"
  },
  {
    ID: "ACT-003",
    Kegiatan: "Kajian Fiqih Ibadah Ibu-Ibu & Lansia",
    Tanggal: "2026-09-23",
    Hari: "Rabu",
    Jam: "09:00 - 11:00",
    Pemateri: "Ust. Drs. Joko Purnomo",
    Keterangan: "Pendopo Binaan Karangmojo",
    Status: "Aktif"
  }
];

export const INITIAL_PENGURUS: Pengurus[] = [
  {
    ID: "PGR-01",
    Nama: "H. Bambang Sugianto",
    Jabatan: "Ketua Wilayah",
    Gender: "Laki-Laki",
    NoHP: "0812-3456-7890",
    Status: "Aktif",
    Kelompok: "Kelompok 1",
    Desa: "Banjarharjo"
  },
  {
    ID: "PGR-02",
    Nama: "Ahmad Choirul M",
    Jabatan: "Sekretaris",
    Gender: "Laki-Laki",
    NoHP: "0819-8765-4321",
    Status: "Aktif",
    Kelompok: "Kaling Barat",
    Desa: "Kaling"
  },
  {
    ID: "PGR-03",
    Nama: "Drs. Joko Purnomo",
    Jabatan: "Bendahara",
    Gender: "Laki-Laki",
    NoHP: "0813-4567-8912",
    Status: "Aktif",
    Kelompok: "Karangmojo 1",
    Desa: "Karangmojo"
  },
  {
    ID: "PGR-04",
    Nama: "M. Yusuf Hamdani",
    Jabatan: "Koor Pembina Generus",
    Gender: "Laki-Laki",
    NoHP: "0817-8901-2345",
    Status: "Aktif",
    Kelompok: "Jaten Krajan",
    Desa: "Jaten"
  }
];

export const INITIAL_INVENTARIS: Inventaris[] = [
  {
    ID: "INV-01",
    NamaBarang: "Sound System Portable Wireless 15 Inch",
    Jumlah: 2,
    Kondisi: "Baik",
    TanggalMasuk: "2026-01-15",
    Keterangan: "Disimpan di Ruang Inventaris Utama",
    Kelompok: "Kelompok 1",
    Desa: "Banjarharjo"
  },
  {
    ID: "INV-02",
    NamaBarang: "Proyektor Epson EB-E01 + Layar Tripod",
    Jumlah: 1,
    Kondisi: "Baik",
    TanggalMasuk: "2026-02-10",
    Keterangan: "Digunakan operasional taklim kajian",
    Kelompok: "Kaling Barat",
    Desa: "Kaling"
  },
  {
    ID: "INV-03",
    NamaBarang: "Matras Silat ASAD Standar Pertandingan",
    Jumlah: 24,
    Kondisi: "Baik",
    TanggalMasuk: "2026-03-05",
    Keterangan: "Latihan rutin beladiri generus",
    Kelompok: "Jaten Krajan",
    Desa: "Jaten"
  }
];

export const INITIAL_JAMAAH: Jamaah[] = [
  {
    ID_Jamaah: "JAM-001",
    Nama_Lengkap: "Muhammad Rayhan Al-Fatih",
    TanggalLahir: "2015-04-12",
    Gender: "Laki-Laki",
    Kelas_Usia: "Caberawit",
    Kelas: "Caberawit A",
    Nama_Kelompok: "Kelompok 1",
    Desa: "Banjarharjo",
    Alamat: "Banjarharjo RT 01 / RW 01",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-002",
    Nama_Lengkap: "Aisyah Nur Salsabila",
    TanggalLahir: "2014-08-20",
    Gender: "Perempuan",
    Kelas_Usia: "Caberawit",
    Kelas: "Caberawit A",
    Nama_Kelompok: "Kelompok 1",
    Desa: "Banjarharjo",
    Alamat: "Banjarharjo RT 02 / RW 01",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-003",
    Nama_Lengkap: "Bintang Pratama Putra",
    TanggalLahir: "2012-03-10",
    Gender: "Laki-Laki",
    Kelas_Usia: "Pra Remaja",
    Kelas: "Umum",
    Nama_Kelompok: "Kelompok 2",
    Desa: "Banjarharjo",
    Alamat: "Banjarharjo RT 04 / RW 02",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-004",
    Nama_Lengkap: "Rizky Dwi Saputra",
    TanggalLahir: "2009-11-05",
    Gender: "Laki-Laki",
    Kelas_Usia: "Remaja",
    Kelas: "Umum",
    Nama_Kelompok: "Kaling Barat",
    Desa: "Kaling",
    Alamat: "Kaling Barat RW 02",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-005",
    Nama_Lengkap: "Fatimah Azzahra",
    TanggalLahir: "2004-06-18",
    Gender: "Perempuan",
    Kelas_Usia: "Muda-Mudi",
    Kelas: "Umum",
    Nama_Kelompok: "Karangmojo 1",
    Desa: "Karangmojo",
    Alamat: "Karangmojo RT 03 / RW 01",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-006",
    Nama_Lengkap: "H. Slamet Widodo",
    TanggalLahir: "1972-02-14",
    Gender: "Laki-Laki",
    Kelas_Usia: "Bapak-Bapak",
    Kelas: "Umum",
    Nama_Kelompok: "Jaten Krajan",
    Desa: "Jaten",
    Alamat: "Jaten Permai Blok B-12",
    Keaktifan: "Aktif"
  },
  {
    ID_Jamaah: "JAM-007",
    Nama_Lengkap: "Hj. Siti Rohmah",
    TanggalLahir: "1975-09-22",
    Gender: "Perempuan",
    Kelas_Usia: "Ibu-Ibu",
    Kelas: "Umum",
    Nama_Kelompok: "Jaten Krajan",
    Desa: "Jaten",
    Alamat: "Jaten Permai Blok B-12",
    Keaktifan: "Aktif"
  }
];

export const INITIAL_PRESENSI: PresensiRecord[] = [
  {
    Tanggal: "2026-09-19",
    Hari: "Sabtu",
    Kelompok: "Caberawit",
    Kelas: "Caberawit A",
    NamaJamaah: "Muhammad Rayhan Al-Fatih",
    StatusPresensi: "Hadir",
    Karakter29: "Sudah",
    JenisKegiatan: "KBM Rutin Caberawit",
    Pemateri: "Ustzh. Maryam",
    Jurnal: "Materi Akhlak & Tilawati Jilid 2",
    Admin: "Super Admin"
  }
];

export function calculateAge(dobString?: string): string {
  if (!dobString) return "-";
  const dob = new Date(dobString);
  if (isNaN(dob.getTime())) return "-";
  const diffMs = Date.now() - dob.getTime();
  const ageDate = new Date(diffMs);
  return Math.abs(ageDate.getUTCFullYear() - 1970) + " Thn";
}
