/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePOS } from '../POSContext';
import { Product, FormulaItem, RawIngredient } from '../types';
import { Plus, Trash2, Edit2, Check, X, FileText, Sparkles, Scale, Percent, Coffee, Layers } from 'lucide-react';

export default function Products() {
  const {
    products,
    ingredients,
    addProduct,
    updateProduct,
    deleteProduct,
    calculateProductCost
  } = usePOS();

  // Mode states: 'list' | 'add' | 'edit'
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [category, setCategory] = useState('Minuman Kopi');
  const [imageUrl, setImageUrl] = useState('');
  const [formula, setFormula] = useState<FormulaItem[]>([]);

  // Category list for preset auto-input
  const existingCategories = useMemo(() => {
    const list = new Set(products.map(p => p.category));
    return Array.from(list);
  }, [products]);

  // Format currency helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // Live Formula cost calculation feedback in UI
  const liveCostPrice = useMemo(() => {
    return calculateProductCost(formula);
  }, [formula, ingredients, calculateProductCost]);

  const liveMarginPercent = useMemo(() => {
    if (price <= 0) return 0;
    const profit = price - liveCostPrice;
    return Math.round((profit / price) * 100);
  }, [price, liveCostPrice]);

  // Reset form helper
  const resetForm = () => {
    setName('');
    setPrice(0);
    setCategory('Minuman Kopi');
    setImageUrl('');
    setFormula([]);
    setEditingProductId(null);
  };

  // Switch to Add Form
  const handleOpenAdd = () => {
    resetForm();
    // Pre-populate with one empty formula slot for convenience
    if (ingredients.length > 0) {
      setFormula([{ ingredientId: ingredients[0].id, quantity: 10 }]);
    }
    setViewMode('add');
  };

  // Switch to Edit Form
  const handleOpenEdit = (p: Product) => {
    setName(p.name);
    setPrice(p.price);
    setCategory(p.category);
    setImageUrl(p.imageUrl || '');
    setFormula(p.formula ? [...p.formula] : []);
    setEditingProductId(p.id);
    setViewMode('edit');
  };

  // Add Ingredient row to formula repeater
  const handleAddFormulaRow = () => {
    if (ingredients.length === 0) return;
    // Add first unused ingredient or default first
    const unused = ingredients.find(ing => !formula.some(f => f.ingredientId === ing.id));
    const nextId = unused ? unused.id : ingredients[0].id;
    setFormula([...formula, { ingredientId: nextId, quantity: 5 }]);
  };

  // Remove Ingredient row from formula repeater
  const handleRemoveFormulaRow = (index: number) => {
    setFormula(formula.filter((_, idx) => idx !== index));
  };

  // Edit ingredient selection fields in row
  const handleFormulaRowChange = (index: number, field: keyof FormulaItem, value: any) => {
    const updated = formula.map((item, idx) => {
      if (idx === index) {
        return {
          ...item,
          [field]: field === 'quantity' ? (parseFloat(value) || 0) : value
        };
      }
      return item;
    });
    setFormula(updated);
  };

  // Handle Form Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Nama produk tidak boleh kosong.');
      return;
    }
    if (price <= 0) {
      alert('Harga jual harus lebih besar dari Rp 0.');
      return;
    }
    if (formula.length === 0) {
      if (!confirm('Produk ini tidak memiliki formula bahan baku. Berarti stok bahan baku tidak akan berkurang saat produk ini terjual. Lanjutkan?')) {
        return;
      }
    }

    // Filter out invalid/zero quantity formula items
    const cleanedFormula = formula.filter(f => f.ingredientId && f.quantity > 0);

    const productPayload = {
      name,
      price,
      category,
      imageUrl: imageUrl.trim() || undefined,
      formula: cleanedFormula
    };

    if (viewMode === 'add') {
      addProduct(productPayload);
    } else if (viewMode === 'edit' && editingProductId) {
      updateProduct(editingProductId, productPayload);
    }

    resetForm();
    setViewMode('list');
  };

  return (
    <div id="product-management-view" className="flex flex-col gap-6">
      {/* HEADER BAR */}
      <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Coffee className="w-6 h-6 text-amber-600 animate-pulse" />
            Kelola Menu & Formula Masakan
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Daftarkan menu andalan kafe Anda dan rancang komposisi resep bahan baku (formula) di bawah ini.
          </p>
        </div>

        {viewMode === 'list' && (
          <button
            id="add-product-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu Baru
          </button>
        )}
      </div>

      {/* FORM MODE: ADD OR EDIT */}
      {viewMode !== 'list' && (
        <form onSubmit={handleSubmit} className="bg-white border text-slate-800 border-slate-200 shadow-sm rounded-2xl overflow-hidden p-6 animate-slide-up flex flex-col gap-6">
          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              {viewMode === 'add' ? 'Lengkapi Data Menu Baru & Resep' : 'Sunting Detail Produk & Resep'}
            </h3>
            <button
              type="button"
              onClick={() => { resetForm(); setViewMode('list'); }}
              className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
            >
              ✕ Batal
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* LEFT COLUMN: BASIC DATA */}
            <div className="flex flex-col gap-4">
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-1">1. Informasi Umum Menu</h4>
              
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Nama Produk / Menu</label>
                <input
                  id="prod-name-field"
                  type="text"
                  required
                  className="w-full bg-slate-50 border border-slate-350 px-3 py-2 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="Misal: Kopi Susu Aren dingin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Kategori Menu</label>
                  <select
                    id="prod-cat-field"
                    className="w-full bg-slate-50 border border-slate-350 px-3 py-2 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Minuman Kopi">Minuman Kopi</option>
                    <option value="Minuman Non-Kopi">Minuman Non-Kopi</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Cemilan">Cemilan</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Harga Jual Konsumen (IDR)</label>
                  <input
                    id="prod-price-field"
                    type="number"
                    required
                    min="1"
                    className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                    placeholder="25000"
                    value={price || ''}
                    onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">URL Gambar Produk (Opsional)</label>
                <input
                  id="prod-img-field"
                  type="url"
                  className="w-full bg-slate-50 border border-slate-300 px-3 py-2 text-slate-800 text-sm rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Pasang link foto Unsplash bertema kopi agar kasir tampil lebih cantik.</span>
              </div>

              {/* LIVE COGS PREVIEW SUMMARY CARD */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2 mt-2">
                <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                  <span className="text-xs text-slate-500">Harga Jual Menu:</span>
                  <span className="text-sm font-extrabold text-slate-800">{formatIDR(price)}</span>
                </div>
                <div className="flex justify-between items-center bg-white p-2.5 rounded-lg border border-slate-100">
                  <span className="text-xs text-slate-500">Total Biaya Bahan Baku (HPP):</span>
                  <span className="text-sm font-extrabold text-amber-700">{formatIDR(liveCostPrice)}</span>
                </div>
                <div className="flex justify-between items-center bg-amber-50 p-2.5 rounded-lg border border-amber-100">
                  <span className="text-xs font-extrabold text-amber-805">Estimasi Keuntungan Kotor:</span>
                  <div className="text-right">
                    <span className="text-sm font-black text-amber-800 block">
                      {formatIDR(price - liveCostPrice)}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600">
                      Margin Profit {liveMarginPercent}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: REPEATER FORMULA */}
            <div className="flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-slate-100 pt-6 lg:pt-0 lg:pl-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-1">
                <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest">2. Formula Pengurangan Stok</h4>
                <button
                  id="add-formula-row-btn"
                  type="button"
                  onClick={handleAddFormulaRow}
                  className="px-2.5 py-1 text-[11px] bg-slate-100 hover:bg-slate-200 border border-slate-350 font-bold rounded-lg text-slate-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Bahan
                </button>
              </div>

              {ingredients.length === 0 ? (
                <div className="text-center p-6 bg-rose-50 border border-rose-150 rounded-xl text-rose-800">
                  <p className="text-xs font-bold">Belum ada Bahan Baku yang terdaftar.</p>
                  <p className="text-[10px] mt-1">Silakan simpan menu ini terlebih dahulu atau pergi ke tab "Bahan Baku & Stok" untuk mendaftarkan stok bahan dasar kafe seperti biji kopi, susu, cup, dsb.</p>
                </div>
              ) : formula.length === 0 ? (
                <div className="text-center p-8 bg-slate-5 w-full rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center">
                  <Layers className="w-7 h-7 text-slate-400 mb-2" />
                  <p className="text-xs font-bold text-slate-600">Bahan resep kosong</p>
                  <p className="text-[10px] text-slate-400 max-w-[250px] mt-0.5">Tekan "Tambah Bahan" di atas untuk menghubungkan produk ini dengan pengurangan bahan baku otomatis saat terjual.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2 max-h-[300px] overflow-y-auto pr-1">
                  {formula.map((item, index) => {
                    const selectedIng = ingredients.find(i => i.id === item.ingredientId);
                    return (
                      <div key={index} className="flex gap-2 items-center bg-slate-50 border border-slate-150 p-2.5 rounded-xl">
                        {/* Selector */}
                        <div className="flex-1">
                          <select
                            id={`formula-select-ing-${index}`}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-slate-800 text-xs rounded-lg focus:outline-none"
                            value={item.ingredientId}
                            onChange={(e) => handleFormulaRowChange(index, 'ingredientId', e.target.value)}
                          >
                            {ingredients.map(ing => (
                              <option key={ing.id} value={ing.id}>{ing.name} ({ing.unit})</option>
                            ))}
                          </select>
                        </div>

                        {/* Amount */}
                        <div className="w-24 relative">
                          <input
                            id={`formula-qty-input-${index}`}
                            type="number"
                            step="any"
                            min="0.01"
                            required
                            className="w-full bg-white border border-slate-300 pl-2 pr-8 py-1 text-slate-850 text-xs text-right rounded-lg focus:outline-none"
                            placeholder="Qty"
                            value={item.quantity || ''}
                            onChange={(e) => handleFormulaRowChange(index, 'quantity', e.target.value)}
                          />
                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 pointer-events-none">
                            {selectedIng?.unit || 'unit'}
                          </span>
                        </div>

                        {/* Single ingredient cost lookup */}
                        <div className="w-18 text-right text-[10px] font-mono text-slate-400">
                          {selectedIng ? formatIDR(selectedIng.costPerUnit * item.quantity) : '0'}
                        </div>

                        {/* Delete row */}
                        <button
                          id={`del-formula-row-${index}`}
                          type="button"
                          onClick={() => handleRemoveFormulaRow(index)}
                          className="text-slate-450 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* FORM ACTIONS */}
          <div className="border-t border-slate-100 pt-4 flex gap-2 justify-end">
            <button
              id="cancel-product-form"
              type="button"
              onClick={() => { resetForm(); setViewMode('list'); }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
            >
              Batal
            </button>
            <button
              id="submit-product-form"
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
            >
              {viewMode === 'add' ? 'Simpan Menu Baru' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}

      {/* VIEW MODE: MAIN PRODUCT TABLE / CARDS */}
      {viewMode === 'list' && (
        <div id="product-list-container" className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden p-6 text-slate-800 flex flex-col gap-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-600" />
              Katalog Resep Menu ({products.length})
            </h3>
            <span className="text-[11px] text-slate-500 font-medium">COGS terhitung real-time menyesuaikan perolehan harga bahan baku di gudang.</span>
          </div>

          {products.length === 0 ? (
            <div className="text-center py-16 flex flex-col items-center justify-center">
              <div className="p-4 bg-slate-100 rounded-full text-slate-400 mb-3 animate-pulse">
                <Coffee className="w-8 h-8" />
              </div>
              <p className="font-semibold text-slate-600">Menu belum ada</p>
              <p className="text-xs text-slate-400 max-w-sm mt-1">Daftarkan menu/resep produk baru Anda dengan menekan tombol "Tambah Menu Baru" di kanan atas.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => {
                const profitPrice = p.price - p.costPrice;
                const profitMargin = p.price > 0 ? Math.round((profitPrice / p.price) * 100) : 0;
                return (
                  <div id={`manager-card-${p.id}`} key={p.id} className="border border-slate-200 bg-white rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between hover:border-slate-300 hover:shadow-xs transition-all duration-200">
                    {/* Header Image */}
                    <div className="w-full h-32 bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-100">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} referrerPolicy="no-referrer" className="object-cover w-full h-full" />
                      ) : (
                        <div className="p-3 bg-slate-100 rounded-full text-slate-350">
                          <Coffee className="w-10 h-10" />
                        </div>
                      )}
                      {/* Category tag */}
                      <span className="absolute top-3 left-3 bg-white/90 border border-slate-200 text-slate-700 text-[9px] font-black uppercase px-2 py-0.5 rounded-full backdrop-blur-xs">
                        {p.category}
                      </span>
                    </div>

                    {/* Content Detail */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-sm tracking-tight">{p.name}</h4>
                        
                        {/* Cost/Pricing table */}
                        <div className="grid grid-cols-2 gap-2 mt-3 bg-slate-55 border border-slate-150 p-2 rounded-xl text-center">
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 uppercase block">Harga Jual</span>
                            <span className="text-xs font-black text-slate-800">{formatIDR(p.price)}</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-bold text-slate-500 uppercase block">Modal (COGS)</span>
                            <span className="text-xs font-black text-amber-700">{formatIDR(p.costPrice)}</span>
                          </div>
                        </div>

                        {/* Profit margin banner */}
                        <div className="mt-2 flex items-center justify-between text-xs font-bold border-b border-slate-100 pb-2 mb-2">
                          <span className="text-slate-500 font-sans">Margin Untung</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                            profitMargin > 50 
                              ? 'bg-emerald-50 border border-emerald-250 text-emerald-800' 
                              : profitMargin > 30 
                                ? 'bg-amber-50 border border-amber-200 text-amber-700' 
                                : 'bg-rose-50 text-rose-800'
                          }`}>
                            {profitMargin}% ({formatIDR(profitPrice)})
                          </span>
                        </div>

                        {/* Ingredients List description */}
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                            Formula Komposisi Resep
                          </span>
                          {p.formula && p.formula.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {p.formula.map((f, i) => {
                                const ing = ingredients.find(ig => ig.id === f.ingredientId);
                                return (
                                  <span key={i} className="text-[10px] bg-slate-100 text-slate-705 border border-slate-205 px-2 py-0.5 rounded-md">
                                    {ing ? ing.name : 'Unknown'} ({f.quantity}{ing?.unit || ''})
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <span className="text-[10px] italic text-rose-600 font-medium">Beban Tanpa Bahan Baku</span>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2 justify-end">
                        <button
                          id={`edit-prod-btn-${p.id}`}
                          onClick={() => handleOpenEdit(p)}
                          className="px-2.5 py-1.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-600 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          id={`del-prod-btn-${p.id}`}
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin menghapus produk "${p.name}"?`)) {
                              deleteProduct(p.id);
                            }
                          }}
                          className="px-2.5 py-1.5 border border-rose-250 hover:bg-rose-50 text-rose-600 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
