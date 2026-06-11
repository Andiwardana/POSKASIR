/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePOS } from '../POSContext';
import { RawIngredient, StockMovement } from '../types';
import { Scale, Plus, Edit, RefreshCw, AlertTriangle, ChevronRight, BarChart2, Package, Search, LayoutList, History } from 'lucide-react';

export default function StockManager() {
  const {
    ingredients,
    movements,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    addStockManual,
    adjustStockManual
  } = usePOS();

  // Search/Filters states
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal controllers
  const [showAddIngModal, setShowAddIngModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedIng, setSelectedIng] = useState<RawIngredient | null>(null);

  // Form Fields
  const [ingName, setIngName] = useState('');
  const [ingUnit, setIngUnit] = useState('g');
  const [ingStock, setIngStock] = useState<number>(0);
  const [ingMinStock, setIngMinStock] = useState<number>(100);
  const [ingCostUnit, setIngCostUnit] = useState<number>(0);

  // Transaction Fields
  const [adjustValue, setAdjustValue] = useState<number>(0);
  const [adjustNotes, setAdjustNotes] = useState('');

  // Format currency helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // 1. Calculate Analytics
  const totalValuation = useMemo(() => {
    return ingredients.reduce((sum, ing) => sum + (ing.stock * ing.costPerUnit), 0);
  }, [ingredients]);

  const lowStockItems = useMemo(() => {
    return ingredients.filter(ing => ing.stock <= ing.minStock);
  }, [ingredients]);

  // Filtered ingredients
  const filteredIngredients = useMemo(() => {
    return ingredients.filter(i => 
      i.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [ingredients, searchQuery]);

  // Sort stock logs descending
  const sortedMovements = useMemo(() => {
    return [...movements].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [movements]);

  // Reset form helper
  const resetIngForm = () => {
    setIngName('');
    setIngUnit('g');
    setIngStock(0);
    setIngMinStock(100);
    setIngCostUnit(0);
  };

  const handleCreateIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingName.trim()) return;

    addIngredient({
      name: ingName,
      unit: ingUnit,
      stock: ingStock,
      minStock: ingMinStock,
      costPerUnit: ingCostUnit
    });

    resetIngForm();
    setShowAddIngModal(false);
  };

  // Open restock wizard
  const handleOpenRestock = (ing: RawIngredient) => {
    setSelectedIng(ing);
    setAdjustValue(500); // default
    setAdjustNotes('Pasokan bahan baku baru dari suplier');
    setShowRestockModal(true);
  };

  // Commit Restock
  const handleCommitRestock = () => {
    if (!selectedIng || adjustValue <= 0) return;
    addStockManual(selectedIng.id, adjustValue, adjustNotes.trim() || undefined);
    setShowRestockModal(false);
    setSelectedIng(null);
  };

  // Open adjustment audit wizard
  const handleOpenAdjust = (ing: RawIngredient) => {
    setSelectedIng(ing);
    setAdjustValue(ing.stock); // pre-populate with current stock
    setAdjustNotes('Hasil pemeriksaan Opname Stok fisik bulanan');
    setShowAdjustModal(true);
  };

  // Commit Adjustment
  const handleCommitAdjust = () => {
    if (!selectedIng) return;
    adjustStockManual(selectedIng.id, adjustValue, adjustNotes.trim() || undefined);
    setShowAdjustModal(false);
    setSelectedIng(null);
  };

  return (
    <div id="stock-manager-view" className="flex flex-col gap-6">
      {/* SUMMARY STATS PANELS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Inventory valuation */}
        <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3.5 bg-emerald-50 rounded-2xl text-emerald-600">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Valuasi Nilai Bahan Baku</span>
            <span className="text-xl font-black text-emerald-700">{formatIDR(totalValuation)}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">{ingredients.length} Macam bahan terdaftar</span>
          </div>
        </div>

        {/* Card 2: Low Stock Warnings */}
        <div className={`border text-slate-800 shadow-xs rounded-2xl p-5 flex items-center gap-4 ${
          lowStockItems.length > 0 ? 'bg-rose-50 border-rose-250' : 'bg-white border-slate-200'
        }`}>
          <div className={`p-3.5 rounded-2xl ${
            lowStockItems.length > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'
          }`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Peringatan Kritis Stok</span>
            <span className={`text-xl font-black ${lowStockItems.length > 0 ? 'text-rose-700' : 'text-slate-700'}`}>
              {lowStockItems.length === 0 ? 'Semua Aman' : `${lowStockItems.length} Bahan Menipis!`}
            </span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Berada di bawah batas minimum</span>
          </div>
        </div>

        {/* Card 3: Fast Add Trigger */}
        <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-amber-50 rounded-2xl text-amber-600">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider text-slate-400 block">Pemberdayaan Stok</span>
              <span className="text-sm font-extrabold text-slate-800 block">Registrasi Bahan</span>
              <span className="text-[10px] text-slate-500">Mulai formula bumbu/sirup</span>
            </div>
          </div>
          <button
            id="open-add-ing-modal-btn"
            onClick={() => { resetIngForm(); setShowAddIngModal(true); }}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Bahan Baru
          </button>
        </div>
      </div>

      {/* SPLIT SCREEN : LEFT (TABLE OF INGREDIENTS), RIGHT (LOGS LIST) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT COLUMN: Ledger */}
        <div className="xl:col-span-2 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 text-slate-800 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <LayoutList className="w-5 h-5 text-amber-600" />
              <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Ledger Stok Bahan Baku ({ingredients.length})</h3>
            </div>
            
            {/* Search filter for ledger */}
            <div className="w-full md:w-60 relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                id="search-ingredients"
                type="text"
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-850 rounded-lg text-xs focus:outline-none"
                placeholder="Cari bahan baku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {filteredIngredients.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xs font-bold text-slate-500">Bahan baku tidak ditemukan.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-658">
                <thead className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-3 py-3">Nama Bahan</th>
                    <th className="px-3 py-3">Stok Saat Ini</th>
                    <th className="px-3 py-3 text-center">Status</th>
                    <th className="px-3 py-3 text-right">Harga / Unit</th>
                    <th className="px-3 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIngredients.map((ing) => {
                    const isLow = ing.stock <= ing.minStock;
                    const fillPercent = Math.min((ing.stock / (ing.minStock * 4)) * 100, 100);
                    return (
                      <tr id={`ing-row-${ing.id}`} key={ing.id} className="hover:bg-slate-50">
                        {/* Name and ID */}
                        <td className="px-3 py-3 font-semibold text-slate-800">
                          {ing.name}
                          <span className="block text-[9px] text-slate-400 font-normal">Min limit: {ing.minStock} {ing.unit}</span>
                        </td>

                        {/* Current Stock progress */}
                        <td className="px-3 py-3 min-w-[140px] pr-4">
                          <div className="flex items-center justify-between font-bold text-slate-700 mb-1">
                            <span>{Math.round(ing.stock * 100) / 100}</span>
                            <span className="text-[10px] font-semibold text-slate-400 lowercase">{ing.unit}</span>
                          </div>
                          {/* Linear progress bar */}
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all ${
                                isLow ? 'bg-rose-500' : 'bg-emerald-500'
                              }`}
                              style={{ width: `${fillPercent}%` }}
                            ></div>
                          </div>
                        </td>

                        {/* Status label */}
                        <td className="px-3 py-3 text-center">
                          {isLow ? (
                            <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full font-bold text-[9px]">Menipis</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-full font-bold text-[9px]">Sufisien</span>
                          )}
                        </td>

                        {/* Cost per unit */}
                        <td className="px-3 py-3 text-right font-semibold text-slate-805">
                          {formatIDR(ing.costPerUnit)} <span className="text-[10px] text-slate-400">/{ing.unit}</span>
                        </td>

                        {/* Action controllers */}
                        <td className="px-3 py-3 text-right flex justify-end gap-1.5">
                          <button
                            id={`restock-ing-${ing.id}`}
                            onClick={() => handleOpenRestock(ing)}
                            title="Restock dari Supplier"
                            className="p-1.5 text-xs bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg font-bold border border-amber-200 flex items-center gap-1 cursor-pointer"
                          >
                            ➕ Restock
                          </button>
                          <button
                            id={`adjust-ing-${ing.id}`}
                            onClick={() => handleOpenAdjust(ing)}
                            title="Pemeriksaan Stok Opname"
                            className="p-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-705 rounded-lg border border-slate-300 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            📝 Opname
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: RECENT MOVEMENT LOGS */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 text-slate-800 flex flex-col gap-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Log Mutasi Stok Bahan</h3>
          </div>

          <div id="stock-movements-log" className="flex flex-col gap-3.5 max-h-[460px] overflow-y-auto pr-1">
            {sortedMovements.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">Belum ada mutasi tercatat</p>
            ) : (
              sortedMovements.slice(0, 50).map((mov) => {
                const isDeduction = mov.type === 'KELUAR' || mov.type === 'PENJUALAN';
                return (
                  <div key={mov.id} className="border-b border-slate-100 pb-2.5 flex items-start justify-between gap-3 text-xs">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-extrabold text-slate-805 truncate text-xs">{mov.ingredientName}</span>
                        {/* Type Indicator */}
                        <span className={`text-[8px] px-1.5 py-0.2 rounded-md font-bold uppercase ${
                          mov.type === 'MASUK' 
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-150' 
                            : mov.type === 'PENJUALAN' 
                              ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                              : mov.type === 'KELUAR' 
                                ? 'bg-rose-50 text-rose-800 border border-rose-150'
                                : 'bg-indigo-50 text-indigo-805 border border-indigo-150'
                        }`}>
                          {mov.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1 leading-normal italic">{mov.notes}</p>
                      <span className="text-[9px] text-slate-350 block mt-0.5">
                        {new Date(mov.timestamp).toLocaleString('id-ID')}
                      </span>
                    </div>

                    {/* Quantity difference block */}
                    <div className={`text-right font-mono font-bold shrink-0 hover:scale-105 duration-200 text-sm ${
                      isDeduction ? 'text-rose-600' : 'text-emerald-600'
                    }`}>
                      {isDeduction ? '-' : '+'}{mov.quantity}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* REGISTRATION MODAL: NEW RAW INGREDIENT */}
      {showAddIngModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <form onSubmit={handleCreateIngredient} className="bg-white border text-slate-800 border-slate-200 shadow-2xl rounded-2xl w-full max-w-md overflow-hidden animate-slide-up flex flex-col gap-4">
            <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-600" />
                Registrasi Bahan Baku Baru
              </h4>
              <button 
                type="button" 
                onClick={() => setShowAddIngModal(false)}
                className="text-slate-400 hover:text-slate-650 font-bold cursor-pointer"
              >✕</button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Nama Bahan Dasar</label>
                <input
                  id="new-ing-name"
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-505"
                  placeholder="Contoh: Susu Greenfield UHT"
                  value={ingName}
                  onChange={(e) => setIngName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Satuan Unit Ukur</label>
                  <select
                    id="new-ing-unit"
                    className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-505"
                    value={ingUnit}
                    onChange={(e) => setIngUnit(e.target.value)}
                  >
                    <option value="g">Gram (g)</option>
                    <option value="ml">Mililitir (ml)</option>
                    <option value="pcs">Pcs (Lembar/Cup)</option>
                    <option value="kg">Kilogram (kg)</option>
                    <option value="bks">Bungkus (bks)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Harga Beli per Unit (Rp)</label>
                  <input
                    id="new-ing-cost"
                    type="number"
                    min="0.1"
                    step="any"
                    required
                    className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-505"
                    placeholder="Misal 250 (per gram)"
                    value={ingCostUnit || ''}
                    onChange={(e) => setIngCostUnit(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Stok Awal Inventori</label>
                  <input
                    id="new-ing-stock"
                    type="number"
                    min="0"
                    required
                    className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 rounded-xl text-sm focus:outline-none"
                    placeholder="1000"
                    value={ingStock || ''}
                    onChange={(e) => setIngStock(parseFloat(e.target.value) || 0)}
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Batas Minimum (Limit)</label>
                  <input
                    id="new-ing-min"
                    type="number"
                    min="0"
                    required
                    className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-850 rounded-xl text-sm focus:outline-none"
                    placeholder="200"
                    value={ingMinStock || ''}
                    onChange={(e) => setIngMinStock(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex gap-2 justify-end">
              <button 
                type="button" 
                onClick={() => setShowAddIngModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold cursor-pointer"
              >Batal</button>
              <button 
                type="submit"
                className="px-5 py-2 bg-slate-900 border hover:bg-slate-850 text-white rounded-xl text-xs font-bold cursor-pointer"
              >Simpan Bahan</button>
            </div>
          </form>
        </div>
      )}

      {/* RESTOCK DIALOG: INCREMENT INGREDIENT STOCK */}
      {showRestockModal && selectedIng && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border text-slate-800 border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden flex flex-col gap-4 animate-slide-up">
            <div className="bg-slate-50 p-4 border-b border-slate-100 flex justify-between items-center">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                ➕ Restock Bahan: {selectedIng.name}
              </h4>
              <button onClick={() => setShowRestockModal(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">✕</button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Jumlah Satuan Tambahan ({selectedIng.unit})
                </label>
                <input
                  id="restock-qty-field"
                  type="number"
                  min="0.1"
                  step="any"
                  required
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 text-slate-800 font-extrabold rounded-xl text-sm focus:outline-none"
                  placeholder="Pemasukan Qty"
                  value={adjustValue || ''}
                  onChange={(e) => setAdjustValue(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Catatan Pemasukan (Opsional)</label>
                <input
                  id="restock-notes-field"
                  type="text"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-850 text-xs rounded-xl focus:outline-none"
                  placeholder="Misal: Dari Suplier CV Maju Sejahtera"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                />
              </div>

              {/* Cost summary review */}
              <div className="p-3 bg-amber-50 rounded-lg flex justify-between text-xs font-bold border border-amber-100">
                <span className="text-amber-800">Estimasi Pengeluaran Kas:</span>
                <span className="text-amber-700">{formatIDR(selectedIng.costPerUnit * adjustValue)}</span>
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex gap-2 justify-end">
              <button onClick={() => setShowRestockModal(false)} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold cursor-pointer">Batal</button>
              <button onClick={handleCommitRestock} className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold cursor-pointer">Simpan Restock</button>
            </div>
          </div>
        </div>
      )}

      {/* ADJUSTMENT DIALOG: SO/OPNAME PHYSICAL OVERWRITE */}
      {showAdjustModal && selectedIng && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border text-slate-800 border-slate-200 shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden flex flex-col gap-4 animate-slide-up">
            <div className="bg-slate-50 p-4 border-b border-indigo-100 flex justify-between items-center">
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                📝 Opname Stok Fisik: {selectedIng.name}
              </h4>
              <button onClick={() => setShowAdjustModal(false)} className="text-slate-400 hover:text-slate-650 cursor-pointer">✕</button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-[10px] text-slate-450 leading-relaxed">
                Gunakan menu ini jika hasil perhitungan barang fisik di kafe berbeda dari stok di sistem. Masukkan jumlah persediaan barang riil yang Anda temukan di rak.
              </p>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">
                  Stok Fisik Sebenarnya ({selectedIng.unit})
                </label>
                <input
                  id="adjust-qty-field"
                  type="number"
                  min="0"
                  step="any"
                  required
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2.5 text-slate-800 font-extrabold rounded-xl text-sm focus:outline-none"
                  placeholder="Jumlah riil di rak"
                  value={adjustValue === 0 ? '0' : (adjustValue || '')}
                  onChange={(e) => setAdjustValue(parseFloat(e.target.value) || 0)}
                />
              </div>

              {/* Calculate difference */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Selisih Logis:</span>
                <span className={`font-mono font-bold ${
                  adjustValue - selectedIng.stock > 0 
                  ? 'text-emerald-600' 
                  : adjustValue - selectedIng.stock < 0 
                    ? 'text-rose-600' 
                    : 'text-slate-600'
                }`}>
                  {adjustValue - selectedIng.stock > 0 ? '+' : ''}
                  {adjustValue - selectedIng.stock} {selectedIng.unit}
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1 font-sans">Keterangan / Alasan Selisih</label>
                <input
                  id="adjust-notes-field"
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-850 text-xs rounded-xl focus:outline-none animate-pulse-once"
                  placeholder="Misal: tumpah, kelebihan hitung, dsb"
                  value={adjustNotes}
                  onChange={(e) => setAdjustNotes(e.target.value)}
                />
              </div>
            </div>

            <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex gap-2 justify-end">
              <button onClick={() => setShowAdjustModal(false)} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold cursor-pointer">Batal</button>
              <button onClick={handleCommitAdjust} className="px-5 py-2 bg-indigo-650 hover:bg-slate-850 text-white rounded-xl text-xs font-bold cursor-pointer">Simpan Verifikasi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
