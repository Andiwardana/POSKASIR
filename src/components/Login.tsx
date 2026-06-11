/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { usePOS } from '../POSContext';
import { Coffee, Lock, User, AlertCircle, Sparkles, Key, CheckCircle } from 'lucide-react';

export default function Login() {
  const { login } = usePOS();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('Semua kolom harus diisi!');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    // Small delay to simulate nice authorization authentication
    setTimeout(() => {
      const res = login(username, password);
      setLoading(false);
      if (!res.success) {
        setErrorMsg(res.error || 'Username atau Password salah!');
      }
    }, 600);
  };

  const fillCredentials = (user: string, pass: string) => {
    setUsername(user);
    setPassword(pass);
    setErrorMsg('');
  };

  return (
    <div id="login-container-screen" className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center items-center p-4 selection:bg-amber-100 selection:text-amber-900 transition-all duration-300">
      {/* CARD MAIN SECTION */}
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden transition-all duration-300">
        
        {/* TOP COFFEE MOTIF DECORATIVE RINGS */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-amber-50 rounded-full opacity-60 pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-slate-50 rounded-full opacity-60 pointer-events-none" />

        {/* LOGO TITLE HEADER */}
        <div className="text-center mb-8 relative z-10 flex flex-col items-center">
          <div className="p-3 bg-amber-600 text-white rounded-2xl shadow-lg shadow-amber-600/10 mb-4 inline-block transform -rotate-2 hover:rotate-0 transition-transform duration-300">
            <Coffee className="w-8 h-8" />
          </div>
          <h1 className="text-xl font-black text-slate-855 tracking-tight font-sans leading-none flex items-center gap-1.5 justify-center">
            RASA & KARSA
            <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full uppercase">CAFÉ</span>
          </h1>
          <p className="text-[11px] font-bold text-slate-400 mt-1 tracking-wider uppercase">Sistem POS Terintegrasi</p>
          <div className="h-0.5 w-12 bg-amber-500 rounded-full mt-3 mb-1" />
        </div>

        {/* ERROR STATE */}
        {errorMsg && (
          <div id="login-error-alert" className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5 animate-shake">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LOGIN SUBMIT FORM */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Username ID
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <User className="w-4 h-4" />
              </span>
              <input
                id="login-username-input"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-550/20 focus:border-amber-600 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 pl-1">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="login-password-input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-550/20 focus:border-amber-600 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-xl text-xs tracking-wide shadow-md shadow-amber-600/10 cursor-pointer transition-all hover:shadow-lg disabled:opacity-50 active:scale-98 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Menghubungkan Sesi...</span>
              </>
            ) : (
              <span>Masuk Sekarang</span>
            )}
          </button>
        </form>

        {/* DEMO DEMARCATION / SPEED INGRESS CREDENTIALS */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col gap-3 relative z-10 text-slate-800">
          <div className="flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Pilih Akun Demo (Klik untuk Isi Cepat):</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {/* 1. Kasir */}
            <button
              id="login-quick-kasir-btn"
              type="button"
              onClick={() => fillCredentials('kasir', '123')}
              className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-amber-50/50 border border-slate-200/60 hover:border-amber-200 rounded-xl text-left cursor-pointer transition-all group"
            >
              <div className="flex flex-col">
                <span className="text-[11px] font-black text-slate-800 group-hover:text-amber-700 transition-colors">1. Kasir (Andi Kasir)</span>
                <span className="text-[9px] text-slate-450">Hanya melihat tab <strong>Kasir POS</strong></span>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md group-hover:bg-amber-100 group-hover:text-amber-800">kasir / 123</span>
            </button>

            {/* 2. Logistic */}
            <button
              id="login-quick-logistic-btn"
              type="button"
              onClick={() => fillCredentials('logistic', '123')}
              className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-emerald-50/50 border border-slate-200/60 hover:border-emerald-200 rounded-xl text-left cursor-pointer transition-all group"
            >
              <div className="flex flex-col">
                <span className="text-[11px] font-black text-slate-800 group-hover:text-emerald-700 transition-colors">2. Logistik (Budi Logistik)</span>
                <span className="text-[9px] text-slate-450">Bahan Baku & Stok + Formula Menu</span>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md group-hover:bg-emerald-100 group-hover:text-emerald-800">logistic / 123</span>
            </button>

            {/* 3. Super Admin */}
            <button
              id="login-quick-admin-btn"
              type="button"
              onClick={() => fillCredentials('admin', '123')}
              className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200/60 hover:border-indigo-200 rounded-xl text-left cursor-pointer transition-all group"
            >
              <div className="flex flex-col">
                <span className="text-[11px] font-black text-slate-800 group-hover:text-indigo-700 transition-colors">3. Super Admin (Citra)</span>
                <span className="text-[9px] text-slate-450">Akses semua menu penuh & grafik laporan</span>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md group-hover:bg-indigo-100 group-hover:text-indigo-800">admin / 123</span>
            </button>
          </div>
        </div>

      </div>

      {/* FOOTER */}
      <div className="mt-6 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
        Rasa & Karsa Café POS System • v2.1
      </div>
    </div>
  );
}
