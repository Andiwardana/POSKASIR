/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { usePOS } from '../POSContext';
import { Sale, SaleItem } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { DollarSign, Percent, TrendingUp, Calendar, ShoppingBag, Receipt, Search, FileDown, Download } from 'lucide-react';

export default function Reports() {
  const { sales, products, ingredients } = usePOS();
  
  // Search state
  const [invoiceSearch, setInvoiceSearch] = useState('');

  // Format currency helper
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // COLOR THEMES FOR CHARTS
  const COLORS_PALETTE = ['#d97706', '#3b82f6', '#10b981', '#6366f1', '#ec4899', '#f43f5e'];

  // 1. CALCULATE TOP TILES METRICS
  const metrics = useMemo(() => {
    const todayStr = new Date().toDateString();
    
    let totalRevenue = 0;
    let totalCOGS = 0;
    let todayRevenue = 0;
    let todayOrdersCount = 0;

    sales.forEach(s => {
      totalRevenue += s.totalAmount;
      totalCOGS += s.totalCost;
      
      const sDateStr = new Date(s.timestamp).toDateString();
      if (sDateStr === todayStr) {
        todayRevenue += s.totalAmount;
        todayOrdersCount++;
      }
    });

    const totalProfit = totalRevenue - totalCOGS;
    const profitMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;

    return {
      totalRevenue,
      totalCOGS,
      totalProfit,
      profitMargin,
      todayRevenue,
      todayOrdersCount,
      totalOrdersCount: sales.length
    };
  }, [sales]);

  // 2. TIMELINE GRAPH: GROUP INCOME BY DATE (LAST 7 DAYS)
  const timelineChartData = useMemo(() => {
    const daysMap: Record<string, { dateLabel: string; Pendapatan: number; Keuntungan: number }> = {};
    
    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateKey = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      daysMap[dateKey] = {
        dateLabel: dateKey,
        Pendapatan: 0,
        Keuntungan: 0
      };
    }

    sales.forEach(s => {
      const d = new Date(s.timestamp);
      const dateKey = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      if (daysMap[dateKey]) {
        daysMap[dateKey].Pendapatan += s.totalAmount;
        daysMap[dateKey].Keuntungan += s.profit;
      }
    });

    return Object.values(daysMap);
  }, [sales]);

  // 3. TOP PRODUCTS BAR CHART
  const topProductsChartData = useMemo(() => {
    const itemsMap: Record<string, { name: string; Porsi: number; Omset: number }> = {};

    sales.forEach(s => {
      s.items.forEach((it: SaleItem) => {
        if (!itemsMap[it.productName]) {
          itemsMap[it.productName] = { name: it.productName, Porsi: 0, Omset: 0 };
        }
        itemsMap[it.productName].Porsi += it.quantity;
        itemsMap[it.productName].Omset += it.subtotal;
      });
    });

    return Object.values(itemsMap)
      .sort((a, b) => b.Porsi - a.Porsi)
      .slice(0, 5); // top 5
  }, [sales]);

  // 4. PAYMENT TYPE PIE CHART
  const paymentChartData = useMemo(() => {
    const methods: Record<string, number> = { Tunai: 0, QRIS: 0, Debit: 0 };
    sales.forEach(s => {
      if (methods[s.paymentMethod] !== undefined) {
        methods[s.paymentMethod] += s.totalAmount;
      }
    });

    return Object.entries(methods).map(([name, value]) => ({
      name,
      value
    }));
  }, [sales]);

  // 5. INVOICES / RECEIPT TABLE LOGS (CHRONOLOGICAL REVERSED)
  const filteredSales = useMemo(() => {
    return sales.filter(s => 
      s.id.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
      s.paymentMethod.toLowerCase().includes(invoiceSearch.toLowerCase()) ||
      s.items.some(it => it.productName.toLowerCase().includes(invoiceSearch.toLowerCase()))
    ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [sales, invoiceSearch]);

  return (
    <div id="reports-analytics-view" className="flex flex-col gap-6">
      {/* 4 CARDS ROW: FINANCIAL SUMMARY */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today Income */}
        <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-4 flex gap-3.5 items-center">
          <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Omset Hari Ini</span>
            <span className="text-base font-black text-slate-800 block">{formatIDR(metrics.todayRevenue)}</span>
            <span className="text-[10px] text-slate-500">{metrics.todayOrdersCount} Nota penjualan</span>
          </div>
        </div>

        {/* Card 2: Total Income */}
        <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-4 flex gap-3.5 items-center">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Total Omset Toko</span>
            <span className="text-base font-black text-indigo-700 block">{formatIDR(metrics.totalRevenue)}</span>
            <span className="text-[10px] text-slate-500">{metrics.totalOrdersCount} Transaksi kumulatif</span>
          </div>
        </div>

        {/* Card 3: Total Profit */}
        <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-4 flex gap-3.5 items-center">
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Total Laba Kotor</span>
            <span className="text-base font-black text-emerald-700 block">{formatIDR(metrics.totalProfit)}</span>
            <span className="text-[10px] px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded font-bold">{metrics.profitMargin}% Margin</span>
          </div>
        </div>

        {/* Card 4: Total COGS Value */}
        <div className="bg-white border text-slate-800 border-slate-200 shadow-xs rounded-2xl p-4 flex gap-3.5 items-center">
          <div className="p-3 bg-slate-100 rounded-xl text-slate-500">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">Batas Modal HPP</span>
            <span className="text-base font-black text-amber-700 block">{formatIDR(metrics.totalCOGS)}</span>
            <span className="text-[10px] text-slate-450">Terkonsumsi dari formula resep</span>
          </div>
        </div>
      </div>

      {/* ANALYST GRAPHS BENTO GRID AREA */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-slate-800">
        {/* Timeline Chart Area (Spans 2 columns) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col gap-4">
          <div>
            <h4 className="font-extrabold text-sm text-slate-800">Tren Pendapatan & Profit Harian (7 Hari Terakhir)</h4>
            <p className="text-[10px] text-slate-450 mt-0.5">Analisis omset harian dan selisih profit bersih setelah dikurangi modal bahan baku.</p>
          </div>
          
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timelineChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="dateLabel" tick={{ fontSize: 9, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} stroke="#cbd5e1" tickFormatter={(v) => `Rp ${v / 1000}k`} />
                <Tooltip 
                  formatter={(value: any) => [formatIDR(value), '']}
                  contentStyle={{ fontSize: 11, borderRadius: 12, backgroundColor: '#1e293b', color: '#fff', border: 'none' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" name="Total Omset" dataKey="Pendapatan" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" name="Laba Bersih" dataKey="Keuntungan" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Options Pie Chart (1 col) */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col gap-4">
          <div>
            <h4 className="font-extrabold text-sm text-slate-805">Prefrensi Metode Bayar</h4>
            <p className="text-[10px] text-slate-450 mt-0.5">Proporsi omset penjualan berdasarkan metode pembayaran.</p>
          </div>

          <div className="w-full h-56 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_PALETTE[index % COLORS_PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [formatIDR(value), '']}
                  contentStyle={{ fontSize: 10, borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Summary Label */}
            <div className="absolute inset-x-0 mx-auto text-center pointer-events-none flex flex-col">
              <span className="text-[10px] text-slate-400 capitalize">Omset Gabungan</span>
              <span className="text-sm font-black text-slate-800">{formatIDR(metrics.totalRevenue)}</span>
            </div>
          </div>

          {/* Custom Legends list */}
          <div className="grid grid-cols-3 gap-2 text-center text-[10px] mt-2 border-t border-slate-100 pt-3">
            {paymentChartData.map((d, index) => (
              <div key={d.name} className="flex flex-col items-center">
                <span className="font-mono font-bold" style={{ color: COLORS_PALETTE[index % COLORS_PALETTE.length] }}>
                  ● {d.name}
                </span>
                <span className="text-slate-500 font-semibold">{formatIDR(d.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top-Selling products (Spans Full Width in bottom grid tier or 1 col) */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 flex flex-col gap-4 lg:col-span-3">
          <div>
            <h4 className="font-extrabold text-sm text-slate-800">Top 5 Menu Paling Laris (Volume Terjual)</h4>
            <p className="text-[10px] text-slate-450 mt-0.5">Peringkat menu masakan/minuman terfavorit berdasarkan jumlah porsi terjual.</p>
          </div>

          {topProductsChartData.length === 0 ? (
            <p className="text-center text-xs text-slate-400">Belum ada barang terjual</p>
          ) : (
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProductsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} stroke="#cbd5e1" />
                  <YAxis tick={{ fontSize: 9, fill: '#64748b' }} stroke="#cbd5e1" tickFormatter={(v) => `${v} porsi`} />
                  <Tooltip 
                    formatter={(value: any, name: any) => [name === 'Omset' ? formatIDR(value) : `${value} Porsi`, name]}
                    contentStyle={{ fontSize: 11, borderRadius: 12 }}
                  />
                  <Legend iconType="rect" wrapperStyle={{ fontSize: 10 }} />
                  <Bar name="Volume Porsi Terjual" dataKey="Porsi" fill="#d97706" radius={[4, 4, 0, 0]} barSize={40} />
                  <Bar name="Omset Penjualan (IDR)" dataKey="Omset" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* FILTERABLE LIST OF HISTORICAL RECEIPTS */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5 text-slate-800 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-amber-600" />
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight font-sans">Jurnal Buku Penjualan & Margin</h3>
          </div>

          {/* Search bar for invoice logs */}
          <div className="w-full md:w-80 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="invoice-logs-search"
              type="text"
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
              placeholder="Cari ID transaksi, menu, atau jenis pembayaran..."
              value={invoiceSearch}
              onChange={(e) => setInvoiceSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredSales.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-12">Tidak ada jurnal penjualan yang cocok dengan pencarian.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-600">
              <thead className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-3 py-3">ID Nota</th>
                  <th className="px-3 py-3">Tanggal Waktu</th>
                  <th className="px-3 py-3">Item Pesanan</th>
                  <th className="px-3 py-3 text-center">Metode</th>
                  <th className="px-3 py-3 text-right">Modal Kebutuhan (HPP)</th>
                  <th className="px-3 py-3 text-right">Total Transaksi</th>
                  <th className="px-3 py-3 text-right">Keuntungan Kotor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {filteredSales.map((sale) => {
                  const itemsSummaryStr = sale.items.map(it => `${it.productName} (x${it.quantity})`).join(', ');
                  const marginPct = sale.totalAmount > 0 ? Math.round((sale.profit / sale.totalAmount) * 100) : 0;
                  return (
                    <tr id={`sales-row-${sale.id}`} key={sale.id} className="hover:bg-slate-55/60 transition-colors">
                      {/* ID */}
                      <td className="px-3 py-3 font-bold text-slate-900 font-sans">{sale.id}</td>
                      
                      {/* DateTime */}
                      <td className="px-3 py-3 text-[10px] text-slate-450 font-sans">
                        {new Date(sale.timestamp).toLocaleString('id-ID')}
                      </td>
                      
                      {/* Order list summary tooltip */}
                      <td className="px-3 py-3 max-w-xs font-sans text-slate-700 font-medium">
                        <div className="line-clamp-1" title={itemsSummaryStr}>
                          {itemsSummaryStr}
                        </div>
                      </td>

                      {/* Payment */}
                      <td className="px-3 py-3 text-center font-sans">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-bold rounded-md text-[9px]">
                          {sale.paymentMethod}
                        </span>
                      </td>

                      {/* Modal HPP */}
                      <td className="px-3 py-3 text-right text-slate-400">{formatIDR(sale.totalCost || 0)}</td>

                      {/* Total */}
                      <td className="px-3 py-3 text-right font-bold text-slate-800">{formatIDR(sale.totalAmount)}</td>

                      {/* Profit */}
                      <td className="px-3 py-3 text-right font-black text-emerald-700">
                        {formatIDR(sale.profit)}
                        <span className="block text-[8px] text-emerald-500 font-bold font-sans">({marginPct}% margin)</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
