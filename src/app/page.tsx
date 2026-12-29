'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Wallet,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  PiggyBank,
  CreditCard,
  ArrowUp,
  Target,
  FileText,
  Sun,
  Moon,
  BellRing,
  CalendarCheck,
  HandCoins,
  Bell,
  Smartphone,
  Flame,
  Camera,
  Eye,
  EyeOff,
  Lightbulb,
} from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [previewShowBalance, setPreviewShowBalance] = useState(true);
  const [featuresVisible, setFeaturesVisible] = useState(false);
  const featuresRef = useRef<HTMLElement | null>(null);

  // DETEKSI TEMA & AUTO REDIRECT JIKA SUDAH LOGIN
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      router.replace('/dashboard');
    }

    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, [router]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const el = featuresRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setFeaturesVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between relative overflow-hidden font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      {/* GLOWING MESH BACKGROUND */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-96 bg-emerald-400/20 dark:bg-emerald-900/25 blur-[120px] pointer-events-none rounded-full animate-pulse transform-gpu" />

      {/* FIXED NAVBAR HEADER */}
      <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-x border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5 transition-colors">
        <div className="w-full flex justify-between items-center">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 relative shrink-0 transition-transform duration-300 ease-out group-hover:scale-110">
              <Image
                src="/icon-512x512.png"
                alt="Moneta Logo"
                width={32}
                height={32}
                className="object-contain"
                priority
              />
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Moneta
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/auth"
              className="pressable px-3.5 py-1.5 text-xs font-extrabold bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 rounded-xl shadow-md shadow-slate-900/10 transition-all"
            >
              Masuk / Daftar
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
              className="pressable p-1.5 text-slate-700 dark:text-slate-200 bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
              title={isDark ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT LANDMARK */}
      <main className="flex-1 w-full">
        {/* HERO SECTION */}
        <section className="relative w-full px-4 pt-20 pb-8 text-center space-y-4 z-10 max-w-md mx-auto">
          <div
            style={{ '--stagger-index': 0 } as React.CSSProperties}
            className="motion-stagger inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-100/80 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-300 rounded-full text-[10px] font-extrabold shadow-xs hover:scale-105 transition-transform"
          >
            <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400 animate-spin" style={{ animationDuration: '8s' }} />
            <span>AI Finance Tracker • Real-Time PWA</span>
          </div>

          <h1
            style={{ '--stagger-index': 1 } as React.CSSProperties}
            className="motion-stagger text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-snug"
          >
            Catat Sekali Ketik, Keuangan Langsung{' '}
            <span className="text-emerald-600 dark:text-emerald-400 underline decoration-emerald-300 dark:decoration-emerald-700 decoration-wavy decoration-2">
              Terkendali
            </span>
          </h1>

          <p
            style={{ '--stagger-index': 2 } as React.CSSProperties}
            className="motion-stagger text-[11px] font-semibold text-slate-600 dark:text-slate-300 max-w-xs mx-auto leading-relaxed"
          >
            Catat banyak transaksi lewat kalimat AI atau scan struk, pantau{' '}
            <span className="font-extrabold text-slate-800 dark:text-white">Daily Burn Rate</span>,
            terima notifikasi real-time, hingga ekspor PDF &amp; Excel.
          </p>

          {/* TRUST PILLS */}
          <div
            style={{ '--stagger-index': 3 } as React.CSSProperties}
            className="motion-stagger flex flex-wrap items-center justify-center gap-1.5 pt-0.5"
          >
            {['AI Multi-Transaksi', 'Scan Struk', 'Notif Real-Time', 'Privacy Mode'].map((pill) => (
              <span
                key={pill}
                className="px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[9px] font-extrabold text-slate-600 dark:text-slate-300 hover:border-emerald-400 dark:hover:border-emerald-700 transition-colors"
              >
                {pill}
              </span>
            ))}
          </div>

          <div
            style={{ '--stagger-index': 4 } as React.CSSProperties}
            className="motion-stagger pt-1 flex flex-col gap-2"
          >
            <Link
              href="/auth"
              className="pressable w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/25 transition-all hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
            >
              <span>Mulai Catat Gratis</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="pressable w-full py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-extrabold text-xs rounded-xl transition-all shadow-xs"
            >
              Lihat Semua Fitur
            </a>
          </div>

          {/* INTERACTIVE APP PREVIEW MOCKUP */}
          <div
            style={{ '--stagger-index': 5 } as React.CSSProperties}
            className="motion-stagger pt-3"
          >
            <div className="motion-float p-1.5 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl backdrop-blur-md hover:shadow-2xl hover:border-emerald-400/60 dark:hover:border-emerald-700/60 transition-all duration-300">
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-3.5 space-y-3 text-left">
                {/* MINI TOP BAR */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-black text-xs flex items-center justify-center">
                      M
                    </div>
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      Moneta Live Preview
                    </span>
                  </div>
                  <div className="relative p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    <Bell className="w-3.5 h-3.5" />
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] font-black flex items-center justify-center animate-pulse">
                      2
                    </span>
                  </div>
                </div>

                {/* PREVIEW AI MULTI-TRANSAKSI + SCAN STRUK */}
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1.5 hover:bg-emerald-500/15 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-emerald-900 dark:text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400 animate-pulse" />
                      <span>AI Multi-Transaksi &amp; Struk</span>
                    </span>
                    <span className="text-[9px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded-md">
                      2 item terdeteksi
                    </span>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <div className="flex-1 min-w-0 px-2.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] text-slate-700 dark:text-slate-300 truncate font-medium">
                      kopi 25rb gopay &amp; parkir 5rb cash
                    </div>
                    <span className="p-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0">
                      <Camera className="w-3 h-3" />
                    </span>
                    <span className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 shrink-0">
                      Isi
                    </span>
                  </div>
                </div>

                {/* PREVIEW NET WORTH + PRIVACY INTERAKTIF */}
                <div className="p-3 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
                        Total Net Worth
                      </p>
                      <button
                        type="button"
                        onClick={() => setPreviewShowBalance((prev) => !prev)}
                        aria-label="Toggle Pratinjau Saldo"
                        className="pressable p-0.5 rounded-md hover:bg-slate-800 text-emerald-400 cursor-pointer"
                        title="Coba Privacy Mode"
                      >
                        {previewShowBalance ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </button>
                    </div>
                    <p className="text-base font-black mt-0.5">
                      {previewShowBalance ? 'Rp 14.250.000' : '••••••••'}
                    </p>
                  </div>
                  <div className="p-2 bg-slate-800 text-emerald-400 rounded-xl border border-slate-700">
                    <Wallet className="w-4 h-4" />
                  </div>
                </div>

                {/* PREVIEW DAILY BURN RATE */}
                <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>Daily Burn Rate</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[9px] font-black">
                      Ritme Aman
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
                      <span className="text-slate-400 font-bold block text-[9px]">Rata-rata Harian</span>
                      <span className="font-black text-slate-900 dark:text-white">Rp 145.000</span>
                    </div>
                    <div className="p-2 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800">
                      <span className="text-slate-400 font-bold block text-[9px]">Aman Harian</span>
                      <span className="font-black text-emerald-600 dark:text-emerald-400">Rp 180.000</span>
                    </div>
                  </div>
                </div>

                {/* PREVIEW AI INSIGHT */}
                <div className="p-2.5 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 rounded-xl flex items-start gap-2 text-[10px]">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-amber-900 dark:text-amber-200 font-bold leading-snug">
                    AI Insight: Pengeluaran jajan turun 14% minggu ini, pertahankan ritme amanmu!
                  </p>
                </div>

                {/* BANNER TAGIHAN */}
                <div className="p-2.5 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 rounded-xl flex items-center justify-between text-[10px] text-indigo-950 dark:text-indigo-200">
                  <div className="flex items-center gap-2 font-bold min-w-0">
                    <BellRing className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <span className="truncate">Wi-Fi Rumah — Rp 320.000 (H-2)</span>
                  </div>
                  <span className="font-extrabold text-white bg-emerald-600 px-2 py-0.5 rounded-md shrink-0 text-[9px]">
                    Bayar
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section
          id="features"
          ref={featuresRef}
          className="relative z-10 py-8 px-4 bg-white dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 transition-colors"
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <div className="text-center space-y-1">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Semua yang Kamu Butuhkan
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold">
                Dirancang cepat untuk pemakaian harian di layar ponsel.
              </p>
            </div>

            <div className="space-y-3">
              {/* FEATURE AI MULTI & STRUK */}
              <div
                style={{ '--stagger-index': 0 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-700 transition-all duration-200`}
              >
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>AI Multi-Transaksi &amp; Scan Struk</span>
                    <span className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 bg-emerald-600 text-white rounded-md">
                      AI
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Ketik banyak transaksi dalam satu kalimat atau foto struk kasir — nominal, kategori, dompet, dan tanggal langsung terisi otomatis.
                  </p>
                </div>
              </div>

              {/* FEATURE AI INSIGHT & BURN RATE */}
              <div
                style={{ '--stagger-index': 1 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-amber-300 dark:hover:border-amber-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <Flame className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Daily Burn Rate &amp; Evaluasi AI
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Pantau batas pengeluaran aman harian dari sisa anggaran dan dapatkan 3 poin evaluasi plus saran hemat bulanan dari Gemini AI.
                  </p>
                </div>
              </div>

              {/* FEATURE REAL-TIME SOCKET + PUSH */}
              <div
                style={{ '--stagger-index': 2 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>Notifikasi Real-Time &amp; Web Push</span>
                    <span className="text-[8px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 bg-emerald-600 text-white rounded-md">
                      Live
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Notifikasi transaksi, peringatan anggaran 80%/100%, serta pengingat tagihan &amp; utang langsung masuk ke lonceng aplikasi dan layar HP.
                  </p>
                </div>
              </div>

              {/* FEATURE MULTI WALLET & PRIVACY MODE */}
              <div
                style={{ '--stagger-index': 3 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-sky-300 dark:hover:border-sky-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Multi-Dompet &amp; Privacy Mode Global
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Pisahkan saldo Bank, E-Wallet, E-Money, dan Tunai dalam kartu virtual dengan mode sembunyikan saldo yang tersinkron di semua halaman.
                  </p>
                </div>
              </div>

              {/* FEATURE TAGIHAN & UTANG */}
              <div
                style={{ '--stagger-index': 4 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Tagihan Rutin &amp; Utang Piutang
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Bayar tagihan bulanan dengan dompet pilihan, catat cicilan utang/piutang, serta lihat daftar kontak yang sering bertransaksi.
                  </p>
                </div>
              </div>

              {/* FEATURE ANGGARAN & IMPIAN */}
              <div
                style={{ '--stagger-index': 5 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-rose-300 dark:hover:border-rose-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <PiggyBank className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Anggaran Bulanan &amp; Target Impian
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Salin anggaran bulan lalu dalam 1 klik, pantau limit per kategori, dan wujudkan target tabungan masa depanmu.
                  </p>
                </div>
              </div>

              {/* FEATURE EKSPOR & PWA */}
              <div
                style={{ '--stagger-index': 6 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-800 transition-all duration-200`}
              >
                <div className="p-2.5 bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Ekspor PDF, Excel &amp; Kirim Email
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Pratinjau laporan resmi berlogo Moneta, unduh PDF/Excel lintas bulan, atau kirim langsung ke emailmu.
                  </p>
                </div>
              </div>

              {/* FEATURE PWA */}
              <div
                style={{ '--stagger-index': 7 } as React.CSSProperties}
                className={`${featuresVisible ? 'motion-stagger' : 'opacity-0'} p-4 bg-slate-50 dark:bg-slate-900/80 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 group hover:-translate-y-0.5 hover:shadow-md hover:border-slate-400 dark:hover:border-slate-600 transition-all duration-200`}
              >
                <div className="p-2.5 bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl shrink-0 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-slate-900 dark:text-white">
                    Mobile-First PWA &amp; Motion Native
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 font-medium leading-snug mt-0.5">
                    Pasang di layar utama HP dengan pintasan cepat (*app shortcuts*), animasi responsif, dan mode gelap/terang.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 py-6 px-4 text-center border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2 transition-colors">
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Keamanan &amp; Data Terenkripsi</span>
        </div>
        <p className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
          Moneta &copy; {new Date().getFullYear()} • Kelola Keuangan Pribadi Lebih Mudah
        </p>
      </footer>

      {/* FLOATING SCROLL-TO-TOP BUTTON */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Kembali ke Atas"
          className="pressable fixed bottom-5 left-[calc(50%+140px)] -translate-x-1/2 z-50 p-3 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-full shadow-xl border border-slate-700/50 backdrop-blur-md transition-all cursor-pointer"
          title="Kembali ke Atas"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
