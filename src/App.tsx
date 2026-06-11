/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { POSProvider, usePOS } from './POSContext';
import Cashier from './components/Cashier';
import Products from './components/Products';
import StockManager from './components/StockManager';
import Reports from './components/Reports';
import Login from './components/Login';
import { LayoutDashboard, ShoppingCart, Layers, Package, History, BarChart2, Coffee, RefreshCw } from 'lucide-react';

function POSAppContent() {
  const { activeTab, setActiveTab, resetToDefaults, lowStockItems, currentUser, logout } = usePOS();

  // Enforce role boundaries immediately if the activeTab is incorrect for the logged in user
  React.useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'kasir' && activeTab !== 'kasir') {
      setActiveTab('kasir');
    } else if (currentUser.role === 'logistic' && activeTab !== 'stok' && activeTab !== 'produk') {
      setActiveTab('stok');
    }
  }, [currentUser, activeTab, setActiveTab]);

  if (!currentUser) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-800 flex flex-col font-sans transition-colors duration-250">
      {/* GLOBAL HEADER BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-16 flex flex-col sm:flex-row items-center justify-between py-2 sm:py-0 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl shadow-md cursor-pointer transition-transform duration-300">
              <Coffee className="w-5 h-5 rotate-[-5deg]" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-850 flex items-center gap-1.5 leading-none">
                RASA & KARSA
                <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full uppercase">POS Cafe</span>
              </h1>
              <span className="text-[9px] font-semibold text-slate-400 mt-0.5 block">Sistem Kasir & Pengurangan Stok Resep Otomatis</span>
            </div>
          </div>

          {/* Quick status widget & Logged in info */}
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
            {/* Low stock alerts flashing badge */}
            {lowStockItems.length > 0 && (currentUser.role === 'admin' || currentUser.role === 'logistic') && (
              <button 
                onClick={() => setActiveTab('stok')}
                className="flex items-center gap-1 px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[9px] font-extrabold rounded-lg animate-pulse transition-all cursor-pointer"
              >
                ⚠ {lowStockItems.length} Bahan Baku Menipis!
              </button>
            )}

            <button
              id="reset-demo-data-btn"
              onClick={() => {
                if (confirm('Apakah Anda yakin ingin mengatur ulang data POS ke materi demonstrasi awal? Semua transaksi tambahan akan dihapus.')) {
                  resetToDefaults();
                }
              }}
              title="Atur Ulang Data Simutatif"
              className="px-2.5 py-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-550 rounded-lg text-[9px] font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <RefreshCw className="w-2.5 h-2.5 text-slate-400 animate-spin-reverse" />
              Reset Demo
            </button>

            {/* User Identity & Logout */}
            <div id="user-header-badge" className="flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-xl text-xs">
              <div className="flex flex-col text-right">
                <span className="font-extrabold text-slate-800 text-[10px] leading-tight">{currentUser.fullName}</span>
                <span className="text-[8px] font-bold text-amber-700 uppercase leading-none mt-0.5">
                  {currentUser.role === 'admin' ? 'Super Admin' : currentUser.role === 'logistic' ? 'Logistik' : 'Kasir'}
                </span>
              </div>
              <div className="h-5 w-[1px] bg-slate-200" />
              <button
                id="logout-btn"
                onClick={logout}
                className="text-slate-500 hover:text-rose-600 font-extrabold text-[9px] uppercase tracking-wider hover:bg-rose-50 px-2 py-1 rounded-md transition-all cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* CORE WRAPPER LAYOUT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6 w-full">
        
        {/* RESPONSIVE HORIZONTAL NAVIGATION CAROUSEL */}
        <nav className="bg-white border border-slate-200 shadow-3xs p-1.5 rounded-2xl flex gap-1 overflow-x-auto scrollbar-none sticky top-18 z-20 backdrop-blur-md/90">
          {(currentUser.role === 'admin' || currentUser.role === 'kasir') && (
            <button
              id="nav-kasir"
              onClick={() => setActiveTab('kasir')}
              className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'kasir'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                  : 'text-slate-550 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              Kasir POS
            </button>
          )}

          {(currentUser.role === 'admin' || currentUser.role === 'logistic') && (
            <>
              <button
                id="nav-produk"
                onClick={() => setActiveTab('produk')}
                className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  activeTab === 'produk'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                    : 'text-slate-550 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Layers className="w-4 h-4" />
                Formula Menu
              </button>
              <button
                id="nav-stok"
                onClick={() => setActiveTab('stok')}
                className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap relative ${
                  activeTab === 'stok'
                    ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                    : 'text-slate-550 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Package className="w-4 h-4" />
                Bahan Baku & Stok
                {lowStockItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-600 outline outline-2 outline-white text-white font-extrabold text-[8px] h-4 min-w-4 px-1 rounded-full flex items-center justify-center animate-bounce">
                    {lowStockItems.length}
                  </span>
                )}
              </button>
            </>
          )}

          {currentUser.role === 'admin' && (
            <button
              id="nav-laporan"
              onClick={() => setActiveTab('laporan')}
              className={`flex-1 min-w-[90px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                activeTab === 'laporan'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/10'
                  : 'text-slate-550 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              Grafik Analitik & Laporan
            </button>
          )}
        </nav>

        {/* CONTAINER VIEWPORTS (DYNAMICS WITH ANIMATIONS TRIGGER) */}
        <main className="flex-1 min-h-[500px]">
          {activeTab === 'kasir' && (currentUser.role === 'admin' || currentUser.role === 'kasir') && <Cashier />}
          {activeTab === 'produk' && (currentUser.role === 'admin' || currentUser.role === 'logistic') && <Products />}
          {activeTab === 'stok' && (currentUser.role === 'admin' || currentUser.role === 'logistic') && <StockManager />}
          {activeTab === 'laporan' && currentUser.role === 'admin' && <Reports />}
        </main>
      </div>

      {/* FOOTER METRICS INFO */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-400 mt-auto text-[10px] font-semibold">
        <p>© 2026 Rasa & Karsa Specialty Café POS. Hak Cipta Dilindungi Undang-Undang.</p>
        <p className="mt-1 font-mono text-slate-300 text-[9px]">Sistem Terhubung Cloud Run Sandbox Port 3000 — Offline First Local Storage Enabled</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <POSProvider>
      <POSAppContent />
    </POSProvider>
  );
}
