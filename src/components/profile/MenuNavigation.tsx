'use client';

import Link from 'next/link';
import { Target, Tag, FileText, ChevronRight, PieChart as PieIcon, Sparkles, CreditCard, HandCoins } from 'lucide-react';

interface MenuNavigationProps {
  user?: any;
}

const MENU_GROUPS = [
  {
    label: 'Perencanaan & Tagihan',
    items: [
      {
        title: 'Anggaran Bulanan',
        desc: 'Atur batas pengeluaran per kategori',
        href: '/dashboard/budgets',
        icon: Target,
        bg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      },
      {
        title: 'Tagihan & Langganan',
        desc: 'Pantau pengeluaran rutin bulanan',
        href: '/dashboard/subscriptions',
        icon: CreditCard,
        bg: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
      },
      {
        title: 'Utang & Piutang',
        desc: 'Catat pinjaman & cicilan jatuh tempo',
        href: '/dashboard/debts',
        icon: HandCoins,
        bg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
      },
      {
        title: 'Target Tabungan & Impian',
        desc: 'Pantau progres dana masa depan',
        href: '/dashboard/goals',
        icon: Sparkles,
        bg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
      },
    ],
  },
  {
    label: 'Analisis & Data',
    items: [
      {
        title: 'Analitik & Grafik',
        desc: 'Visualisasi porsi pengeluaran & arus kas',
        href: '/dashboard/stats',
        icon: PieIcon,
        bg: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
      },
      {
        title: 'Ekspor Laporan PDF & Excel',
        desc: 'Pratinjau, unduh & kirim ke email',
        href: '/dashboard/export',
        icon: FileText,
        bg: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
      },
      {
        title: 'Kelola Kategori',
        desc: 'Atur ikon, warna & jenis kategori',
        href: '/dashboard/categories',
        icon: Tag,
        bg: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
      },
    ],
  },
];

export default function MenuNavigation({ user: _user }: MenuNavigationProps) {
  let itemCounter = 0;
  return (
    <div className="space-y-4 font-sans">
      {MENU_GROUPS.map((group) => (
        <div key={group.label} className="space-y-1.5">
          <p className="text-[11px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-wider px-1">
            {group.label}
          </p>
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800/80 shadow-2xs overflow-hidden">
            {group.items.map((item) => {
              const Icon = item.icon;
              const staggerIdx = itemCounter++;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{ '--stagger-index': Math.min(staggerIdx, 7) } as React.CSSProperties}
                  className="motion-stagger pressable flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/70 group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className={`p-2 rounded-xl ${item.bg} group-hover:scale-105 transition-transform shrink-0`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{item.title}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-300 font-medium truncate">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-300 group-hover:translate-x-0.5 transition-transform shrink-0 ml-2" />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
