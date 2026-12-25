import React from 'react';
import type { SessionRole } from '../types';
import {
  Shield,
  LogOut,
  Menu,
  Search,
  Home,
  Users,
  Package,
  IdCard,
  CheckSquare,
  ClipboardCheck,
  Eye,
  UserCheck,
  Sun,
  Moon,
} from 'lucide-react';

interface HeaderNavProps {
  sessionRole: SessionRole;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  globalSearch: string;
  onSearchChange: (val: string) => void;
  selectedDesa: string;
  onDesaChange: (val: string) => void;
  selectedKelompok: string;
  onKelompokChange: (val: string) => void;
  desaList: string[];
  kelompokList: string[];
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  sessionRole,
  theme,
  onToggleTheme,
  onLogout,
  activeTab,
  onSelectTab,
  globalSearch,
  onSearchChange,
  selectedDesa,
  onDesaChange,
  selectedKelompok,
  onKelompokChange,
  desaList,
  kelompokList,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const isAdmin = sessionRole === 'admin';
  const showFilterBar = ['pengurus', 'inventaris', 'monitoring'].includes(activeTab);

  return (
    <header className="sticky top-0 z-40 shadow-md w-full max-w-full print:hidden">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white border-b border-emerald-700/50 w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex justify-between items-center gap-2 min-w-0">
          <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
            <img
              src="/logo.webp"
              alt="Logo Karanganyar Barat"
              width={40}
              height={40}
              decoding="async"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-white/25 shadow-inner shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-xl font-extrabold tracking-wide leading-tight uppercase truncate">
                KARANGANYAR BARAT
              </h1>
              <p className="text-[10px] sm:text-xs text-emerald-200/90 font-medium hidden sm:block truncate">
                Sistem Informasi Manajemen &amp; Presensi Wilayah
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            {isAdmin ? (
              <span className="px-2.5 py-1.5 bg-amber-400 text-slate-900 text-[11px] font-bold rounded-xl flex items-center gap-1 shadow-xs">
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </span>
            ) : sessionRole === 'operator' ? (
              <span className="px-2.5 py-1.5 bg-teal-600/90 text-white text-[11px] font-semibold rounded-xl flex items-center gap-1 border border-teal-400/40">
                <UserCheck className="w-3.5 h-3.5 text-teal-100" />
                <span className="hidden sm:inline">Operator</span>
              </span>
            ) : (
              <span className="px-2.5 py-1.5 bg-emerald-700/80 text-emerald-100 text-[11px] font-semibold rounded-xl flex items-center gap-1 border border-emerald-500/40">
                <Eye className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden sm:inline">Akses Baca</span>
              </span>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Ubah ke Tema Terang' : 'Ubah ke Tema Gelap'}
              aria-label={theme === 'dark' ? 'Ubah ke Tema Terang' : 'Ubah ke Tema Gelap'}
              className="bg-emerald-800/80 hover:bg-emerald-700 text-amber-300 p-2 rounded-xl border border-emerald-600/40 transition-all shadow-xs"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={onLogout}
              title="Keluar"
              aria-label="Keluar"
              className="bg-rose-600/85 hover:bg-rose-600 text-white p-2 rounded-xl border border-rose-400/30 transition-all shadow-xs flex items-center gap-1"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu navigasi"
              className="md:hidden bg-emerald-700/80 hover:bg-emerald-600 text-white p-2 rounded-xl border border-emerald-500/40 transition-all"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="bg-emerald-950 text-white text-xs sm:text-sm w-full">
        <div className="max-w-7xl mx-auto px-3 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2 min-w-0">
          <div className={`${mobileMenuOpen ? 'flex' : 'hidden'} md:flex flex-col md:flex-row md:flex-wrap md:items-center gap-1 min-w-0`}>
            <button
              onClick={() => { onSelectTab('beranda'); setMobileMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                activeTab === 'beranda' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Beranda</span>
            </button>

            <button
              onClick={() => { onSelectTab('pengurus'); setMobileMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                activeTab === 'pengurus' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Pengurus</span>
            </button>

            <button
              onClick={() => { onSelectTab('inventaris'); setMobileMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                activeTab === 'inventaris' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Inventaris</span>
            </button>

            <button
              onClick={() => { onSelectTab('jamaah'); setMobileMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                activeTab === 'jamaah' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
              }`}
            >
              <IdCard className="w-4 h-4" />
              <span>Data Jamaah</span>
            </button>

            {sessionRole !== 'access' && (
              <button
                onClick={() => { onSelectTab('presensi'); setMobileMenuOpen(false); }}
                className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                  activeTab === 'presensi' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                <span>Presensi</span>
              </button>
            )}

            <button
              onClick={() => { onSelectTab('monitoring'); setMobileMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg font-medium transition-all flex items-center space-x-1.5 shrink-0 ${
                activeTab === 'monitoring' ? 'bg-emerald-800 text-amber-300 font-bold' : 'hover:bg-emerald-900 text-slate-200'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Monitoring</span>
            </button>
          </div>

          {/* Contextual Filter Bar (responsive grid, no horizontal overflow) */}
          {showFilterBar && (
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-emerald-900 w-full lg:w-auto min-w-0">
              <div className={`relative col-span-2 min-w-0 ${activeTab === 'pengurus' ? 'sm:w-56 lg:w-64' : 'sm:w-44'}`}>
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={activeTab === 'pengurus' ? 'Cari nama, jabatan, desa, kelompok...' : 'Cari data...'}
                  className="w-full bg-emerald-900/90 border border-emerald-700 text-white rounded-lg pl-7 pr-2.5 py-1.5 text-xs focus:ring-1 focus:ring-amber-400 focus:outline-hidden placeholder-emerald-300/60"
                />
                <Search className="w-3.5 h-3.5 absolute left-2 top-2 text-emerald-300" />
              </div>

              <div className="min-w-0 sm:w-36">
                <select
                  value={selectedDesa}
                  onChange={(e) => onDesaChange(e.target.value)}
                  className="w-full bg-emerald-900 border border-emerald-700 text-white rounded-lg px-2 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-amber-400 focus:outline-hidden truncate"
                >
                  <option value="Semua">Semua Desa</option>
                  {desaList.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="min-w-0 sm:w-40">
                <select
                  value={selectedKelompok}
                  onChange={(e) => onKelompokChange(e.target.value)}
                  className="w-full bg-emerald-900 border border-emerald-700 text-white rounded-lg px-2 py-1.5 text-xs font-semibold focus:ring-1 focus:ring-amber-400 focus:outline-hidden truncate"
                >
                  <option value="Semua">Semua Kelompok</option>
                  {kelompokList.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};
