'use client';

import Link from 'next/link';
import { ArrowLeft, BellRing } from 'lucide-react';
import NotificationSettings from '@/components/profile/NotificationSettings';

export default function NotificationsPage() {
  return (
    <div className="p-4 space-y-4 font-sans text-slate-900 dark:text-slate-100 transition-colors">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/menu"
          aria-label="Kembali ke Menu"
          className="p-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Notifikasi & Pengingat
          </h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-300 font-medium">
            Atur push notification perangkat, tagihan, anggaran & transaksi
          </p>
        </div>
      </div>

      <NotificationSettings />
    </div>
  );
}
