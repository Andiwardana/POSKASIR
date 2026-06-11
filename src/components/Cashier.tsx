/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePOS } from '../POSContext';
import { Product, CartItem } from '../types';
import { Search, ShoppingCart, Trash2, Plus, Minus, CreditCard, RotateCcw, AlertTriangle, CheckCircle, Info, Receipt } from 'lucide-react';

export default function Cashier() {
  const {
    products,
    ingredients,
    cart,
    addToCart,
    removeFromCart,
    updateCartQty,
    clearCart,
    checkout
  } = usePOS();

  // Cashier filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Debit'>('Tunai');
  const [cashPaid, setCashPaid] = useState<number>(0);
  const [customCashAmount, setCustomCashAmount] = useState<string>('');
  
  // Dialog state
  const [successReceipt, setSuccessReceipt] = useState<any | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Dynamic list of categories
  const categories = useMemo(() => {
    const list = new Set(products.map(p => p.category));
    return ['Semua', ...Array.from(list)];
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

  // Helper to check if ingredients are sufficient for a product before ordering
  const getProductStockStatus = (product: Product) => {
    let maxBuildable = Infinity;
    
    if (!product.formula || product.formula.length === 0) return { sufficient: true, max: 999 };

    product.formula.forEach(fItem => {
      const ing = ingredients.find(i => i.id === fItem.ingredientId);
      if (!ing) {
        maxBuildable = 0;
        return;
      }
      const buildableByThis = Math.floor(ing.stock / fItem.quantity);
      if (buildableByThis < maxBuildable) {
        maxBuildable = buildableByThis;
      }
    });

    return {
      sufficient: maxBuildable > 0,
      max: maxBuildable === Infinity ? 999 : maxBuildable
    };
  };

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const totalCartPrice = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }, [cart]);

  // Handle Quick Cash Buttons click
  const handleQuickCash = (amount: number) => {
    setCashPaid(amount);
    setCustomCashAmount(amount.toString());
  };

  // Handle manual input cash keypress
  const handleCustomCashChange = (val: string) => {
    const numeric = parseInt(val.replace(/[^0-9]/g, '')) || 0;
    setCashPaid(numeric);
    setCustomCashAmount(val);
  };

  // Opens payment screen
  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    setCashPaid(totalCartPrice);
    setCustomCashAmount(totalCartPrice.toString());
    setPaymentMethod('Tunai');
    setPaymentError(null);
    setShowPaymentModal(true);
  };

  // Finalizes Payment
  const handleProcessPayment = () => {
    const result = checkout(paymentMethod, cashPaid);
    if (result.success) {
      // Record completed transaction snapshot for the immediate receipt dialog
      const receiptSnapshot = {
        id: `TX-${Date.now().toString().slice(-6)}`,
        timestamp: new Date().toISOString(),
        items: cart.map(c => ({
          name: c.product.name,
          quantity: c.quantity,
          price: c.product.price,
          subtotal: c.product.price * c.quantity
        })),
        total: totalCartPrice,
        payMethod: paymentMethod,
        paid: paymentMethod === 'Tunai' ? cashPaid : totalCartPrice,
        change: result.change || 0
      };

      setSuccessReceipt(receiptSnapshot);
      setShowPaymentModal(false);
    } else {
      setPaymentError(result.error || 'Terjadi kesalahan sistem.');
    }
  };

  // Recommendations for Cash values
  const cashSuggestions = useMemo(() => {
    const suggestions: number[] = [];
    if (totalCartPrice <= 0) return suggestions;

    // Direct Exact
    suggestions.push(totalCartPrice);

    // Rounded up to nearest 10k, 20k, 50k, 100k
    const multiples = [10000, 20000, 50000, 100000];
    multiples.forEach(m => {
      const rounded = Math.ceil(totalCartPrice / m) * m;
      if (rounded > totalCartPrice && !suggestions.includes(rounded)) {
        suggestions.push(rounded);
      }
    });

    // Add high bills if not present
    if (totalCartPrice < 50000 && !suggestions.includes(50000)) suggestions.push(50000);
    if (totalCartPrice < 100000 && !suggestions.includes(100000)) suggestions.push(100000);

    return suggestions.sort((a, b) => a - b).slice(0, 4);
  }, [totalCartPrice]);

  return (
    <div id="cashier-view" className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-180px)]">
      {/* LEFT AREA: Catalog */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Search and Categories Header */}
        <div className="bg-white border border-slate-200 shadow-xs rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search Input */}
          <div className="relative w-full md:max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
              <Search className="w-5 h-5" />
            </span>
            <input
              id="product-search"
              type="text"
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 text-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all text-sm"
              placeholder="Cari nama produk atau kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-medium cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Quick Stats Badge or Refresh */}
          <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Kasir Aktif: {products.length} Produk Terhubung
          </div>
        </div>

        {/* Categories Carousel */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          {categories.map((cat) => (
            <button
              id={`cat-btn-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid Area */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 flex flex-col items-center justify-center text-center">
            <div className="p-4 bg-amber-50 rounded-full text-amber-500 mb-3">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <p className="font-semibold text-slate-800 text-base">Produk tidak ditemukan</p>
            <p className="text-xs text-slate-500 max-w-sm mt-1">
              Tidak ada produk pencarian "{searchQuery}" atau di kategori "{selectedCategory}". Silakan ubah filter Anda.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((p) => {
              const status = getProductStockStatus(p);
              return (
                <div
                  id={`prod-card-${p.id}`}
                  key={p.id}
                  onClick={() => status.sufficient ? addToCart(p) : null}
                  className={`group bg-white border rounded-2xl overflow-hidden shadow-xs relative transition-all duration-300 select-none flex flex-col justify-between ${
                    status.sufficient
                      ? 'border-slate-200 hover:border-amber-400 hover:shadow-md cursor-pointer active:scale-98'
                      : 'border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed'
                  }`}
                >
                  {/* Stock counter indicators */}
                  <div className="absolute top-2 right-2 z-10">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      status.sufficient 
                        ? status.max < 10 
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-700'
                        : 'bg-rose-600 text-white shadow-xs'
                    }`}>
                      {status.sufficient ? `Stok: ${status.max}` : 'Habis'}
                    </span>
                  </div>

                  {/* Image View */}
                  <div className="w-full h-36 bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-100">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-4xl font-bold text-slate-300 uppercase">
                        {p.name.slice(0, 2)}
                      </span>
                    )}
                  </div>

                  {/* Body Text */}
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase block mb-0.5">
                        {p.category}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-amber-700 transition-colors">
                        {p.name}
                      </h4>
                    </div>

                    <div className="mt-2 flex items-center justify-between pt-2 border-t border-slate-50">
                      <span className="text-sm font-extrabold text-amber-700">
                        {formatIDR(p.price)}
                      </span>

                      {/* Tooltip Hover of Ingredients/Formula Info */}
                      <div className="relative group/tooltip">
                        <Info className="w-4 h-4 text-slate-400 hover:text-slate-600 cursor-help" />
                        <div className="absolute right-0 bottom-full mb-2 hidden group-hover/tooltip:block z-20 bg-slate-900 text-white p-2 rounded-xl text-[10px] whitespace-nowrap shadow-xl max-w-xs transition-opacity">
                          <p className="font-bold border-b border-slate-700 mb-1 pb-1">Kebutuhan Bahan:</p>
                          {p.formula.map((f, idx) => {
                            const ing = ingredients.find(ig => ig.id === f.ingredientId);
                            return (
                              <p key={idx}>
                                • {ing ? ing.name : 'Bahan Terhapus'}: {f.quantity} {ing ? ing.unit : 'unit'}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT AREA: Cart Sidebar */}
      <div className="w-full lg:w-96 flex flex-col bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden min-h-[500px]">
        {/* Title Pane */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-600" />
            <h3 className="font-bold text-slate-800">Keranjang Belanja</h3>
          </div>
          <span className="text-xs bg-slate-200 text-slate-700 font-bold px-2.5 py-0.5 rounded-full">
            {cart.reduce((sum, c) => sum + c.quantity, 0)} Item
          </span>
        </div>

        {/* Cart items list */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 max-h-[350px] lg:max-h-[none]">
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
              <div className="p-3 bg-slate-100 rounded-full text-slate-400 mb-3">
                <ShoppingCart className="w-6 h-6 animate-bounce" />
              </div>
              <p className="text-sm font-semibold text-slate-600">Keranjang masih kosong</p>
              <p className="text-xs text-slate-400 max-w-[200px] mt-1">
                Ketuk produk di katalog sebelah kiri untuk memesan.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const status = getProductStockStatus(item.product);
              const maxExtra = status.max;
              return (
                <div
                  id={`cart-item-${item.product.id}`}
                  key={item.product.id}
                  className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex gap-3 transition-all hover:bg-slate-100 relative group"
                >
                  {/* Trash action for quick delete */}
                  <button
                    id={`del-cart-${item.product.id}`}
                    onClick={() => removeFromCart(item.product.id)}
                    className="absolute right-2 top-2 text-slate-400 hover:text-rose-500 hover:scale-110 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-250 overflow-hidden flex items-center justify-center">
                    {item.product.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        referrerPolicy="no-referrer"
                        className="object-cover w-full h-full"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <span className="text-xs font-bold text-slate-400 uppercase">
                        {item.product.name.slice(0, 2)}
                      </span>
                    )}
                  </div>

                  {/* Item Stats */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h5 className="font-bold text-xs text-slate-800 pr-5 truncate">
                        {item.product.name}
                      </h5>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {formatIDR(item.product.price)} x {item.quantity}
                      </span>
                    </div>

                    {/* Numeric stepper */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/50">
                      <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                        <button
                          id={`minus-qty-${item.product.id}`}
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                          className="px-2 py-1 text-slate-500 hover:bg-slate-100 active:bg-slate-200 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 text-xs font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          id={`plus-qty-${item.product.id}`}
                          disabled={maxExtra <= 0}
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                          className={`px-2 py-1 text-slate-500 hover:bg-slate-100 active:bg-slate-200 ${
                            maxExtra <= 0 ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-amber-850">
                        {formatIDR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Billing calculations */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col gap-3">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Subtotal</span>
            <span>{formatIDR(totalCartPrice)}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-500">
            <span>PPN (0%)</span>
            <span>Rp 0</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-slate-850 border-t border-slate-200/50 pt-2">
            <span>Total Belanja</span>
            <span className="text-lg text-amber-700">{formatIDR(totalCartPrice)}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            <button
              id="clear-cart-btn"
              onClick={clearCart}
              disabled={cart.length === 0}
              className="py-2.5 px-3 border border-slate-200 hover:border-slate-300 text-slate-600 rounded-xl text-xs font-bold hover:bg-white active:bg-slate-100 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              id="checkout-btn"
              onClick={handleCheckoutClick}
              disabled={cart.length === 0}
              className="py-2.5 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Pembayaran
            </button>
          </div>
        </div>
      </div>

      {/* MODAL 1: Payment Wizard Screen */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white border text-slate-800 border-slate-200 shadow-2xl rounded-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="bg-slate-50 p-4 border-b border-indigo-100 flex justify-between items-center">
              <h4 className="font-extrabold text-slate-800 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-600" />
                Selesaikan Transaksi Kasir
              </h4>
              <button
                id="close-payment-modal"
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 flex flex-col gap-4">
              {paymentError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl p-3 flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  <div className="font-medium whitespace-pre-line">{paymentError}</div>
                </div>
              )}

              {/* Total Due Badge */}
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-center shadow-xs">
                <span className="text-xs uppercase font-extrabold tracking-wider text-amber-800 block">Total Tagihan</span>
                <span className="text-3xl font-black text-amber-700">{formatIDR(totalCartPrice)}</span>
              </div>

              {/* Choice of Payment Method */}
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tunai', 'QRIS', 'Debit'] as const).map((method) => (
                    <button
                      id={`pay-method-${method.toLowerCase()}`}
                      key={method}
                      onClick={() => {
                        setPaymentMethod(method);
                        if (method !== 'Tunai') {
                          setCashPaid(totalCartPrice);
                        }
                      }}
                      className={`py-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        paymentMethod === method
                          ? 'border-amber-600 bg-amber-50/50 text-amber-750 shadow-xs'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-705'
                      }`}
                    >
                      <span className="text-lg">
                        {method === 'Tunai' ? '💵' : method === 'QRIS' ? '📱' : '💳'}
                      </span>
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* TUNAI SPECIFIC WRAPPERS */}
              {paymentMethod === 'Tunai' && (
                <div className="flex flex-col gap-3">
                  {/* Cash Paid input */}
                  <div>
                    <label className="text-xs font-bold text-slate-600 flex justify-between mb-1">
                      <span>Uang Tunai Diterima</span>
                      <span className="text-amber-800 font-bold">{formatIDR(cashPaid)}</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">Rp</span>
                      <input
                        id="cash-paid-input"
                        type="text"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-800 font-extrabold rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        placeholder="contoh: 50000"
                        value={customCashAmount}
                        onChange={(e) => handleCustomCashChange(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Recommendation amounts buttons */}
                  <div>
                    <span className="text-[11px] font-bold text-slate-500 block mb-1.5 font-sans">Rekomendasi Nominal Uang Pas/Bulat:</span>
                    <div className="flex flex-wrap gap-2">
                      {cashSuggestions.map((amt) => (
                        <button
                          id={`quick-cash-${amt}`}
                          key={amt}
                          onClick={() => handleQuickCash(amt)}
                          className={`px-3 py-1.5 border rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            cashPaid === amt
                              ? 'border-amber-600 bg-amber-105 text-amber-800'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          {amt === totalCartPrice ? 'Uang Pas' : formatIDR(amt)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calculation change check */}
                  {cashPaid >= totalCartPrice && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-800">Kembalian Kasir:</span>
                      <span className="text-lg font-black text-emerald-700">
                        {formatIDR(cashPaid - totalCartPrice)}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* QRIS & DEBIT MOCK NOTICES */}
              {paymentMethod !== 'Tunai' && (
                <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-full text-indigo-700 text-lg">
                    {paymentMethod === 'QRIS' ? '📱' : '💳'}
                  </div>
                  <div className="text-xs text-indigo-900">
                    <p className="font-bold">{paymentMethod === 'QRIS' ? 'QRIS Digital Dinamis' : 'Mesin EDC Bank Kartu Debit'}</p>
                    <p className="text-[10px] mt-0.5 text-indigo-700">
                      Sistem mendeteksi pelunasan instan. Lakukan scan QR atau gesek kartu debit hingga muncul lampu hijau lalu tekan "Proses Bayar".
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer actions */}
            <div className="bg-slate-50 px-5 py-4 border-t border-slate-100 flex items-center gap-3">
              <button
                id="cancel-payment"
                onClick={() => setShowPaymentModal(false)}
                className="flex-1 py-2.5 border border-slate-300 text-slate-700 hover:bg-white rounded-xl text-sm font-semibold transition-all hover:border-slate-400 cursor-pointer"
              >
                Kembali
              </button>
              <button
                id="process-payment-btn"
                disabled={paymentMethod === 'Tunai' && cashPaid < totalCartPrice}
                onClick={handleProcessPayment}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all ${
                  paymentMethod === 'Tunai' && cashPaid < totalCartPrice
                    ? 'bg-slate-305 cursor-not-allowed opacity-75'
                    : 'bg-amber-600 hover:bg-amber-700 cursor-pointer shadow-sm shadow-amber-500/10'
                }`}
              >
                Proses Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: SUCCESS RECEIPT POPUP */}
      {successReceipt && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white text-slate-800 border shadow-2xl rounded-2xl w-full max-w-sm overflow-hidden p-6 relative flex flex-col items-center animate-scale-up">
            {/* Green Success Header */}
            <div className="text-center flex flex-col items-center text-emerald-600 mb-4">
              <div className="p-3 bg-emerald-100 rounded-full mb-2">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-black tracking-tight font-sans">Transaksi Sukses!</h4>
              <p className="text-xs text-slate-400 mt-0.5 font-sans">Stok bahan baku telah otomatis terpotong.</p>
            </div>

            {/* Dotted Receipt Box */}
            <div className="w-full bg-slate-55 border border-slate-200 rounded-xl p-4 font-mono text-[11px] text-slate-700 flex flex-col gap-2 relative">
              <div className="text-center font-bold tracking-wider text-slate-850">
                <h5 className="text-xs uppercase">RASA & KARSA CAFE</h5>
                <p className="font-normal text-[10px] lowercase text-slate-400">Jl. Melati Indah No. 22, Jakarta</p>
                <p className="text-[10px] text-slate-400">=============================</p>
              </div>

              <div className="flex justify-between">
                <span>ID: {successReceipt.id}</span>
                <span>Kasir: Admin POS</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-450">
                <span>Waktu: </span>
                <span>{new Date(successReceipt.timestamp).toLocaleTimeString('id-ID')}</span>
              </div>
              <p className="border-t border-dashed border-slate-300 my-1"></p>

              {/* Items in receipt */}
              <div className="flex flex-col gap-1.5">
                {successReceipt.items.map((it: any, i: number) => (
                  <div key={i} className="flex justify-between items-start gap-4">
                    <span>
                      {it.name} <br />
                      <span className="text-slate-400 text-[10px]">
                        x{it.quantity} @ {formatIDR(it.price)}
                      </span>
                    </span>
                    <span className="font-medium">{formatIDR(it.subtotal)}</span>
                  </div>
                ))}
              </div>

              <p className="border-t border-dashed border-slate-300 my-1"></p>
              <div className="flex justify-between font-bold text-slate-800">
                <span>TOTAL</span>
                <span>{formatIDR(successReceipt.total)}</span>
              </div>
              <p className="text-slate-300">=============================</p>

              <div className="flex justify-between text-slate-600">
                <span>Bayar ({successReceipt.payMethod})</span>
                <span>{formatIDR(successReceipt.paid)}</span>
              </div>
              {successReceipt.payMethod === 'Tunai' && (
                <div className="flex justify-between font-bold text-slate-850">
                  <span>KEMBALIAN</span>
                  <span>{formatIDR(successReceipt.change)}</span>
                </div>
              )}

              <p className="text-center text-[9px] text-slate-400 mt-2 italic">
                Terima kasih atas kunjungan Anda.<br/>Kembalian pas, hati pun puas!
              </p>
            </div>

            {/* Print and Done actions */}
            <div className="mt-5 w-full flex gap-2 font-sans">
              <button
                id="print-sys-btn"
                onClick={() => {
                  alert('Sistem mencetak struk thermal POS ini ke printer kasir... (Koneksi Berhasil)');
                }}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-slate-500" />
                Cetak Struk
              </button>
              <button
                id="done-receipt-btn"
                onClick={() => setSuccessReceipt(null)}
                className="flex-1 py-2 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs cursor-pointer"
              >
                Transaksi Baru
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
