'use client';

import { BellRing } from 'lucide-react';
import NotificationSettings from '@/components/profile/NotificationSettings';
import BackLink from '@/components/ui/BackLink';

export default function NotificationSettingsPage() {
  return (
    <div className="p-4 space-y-4 font-sans text-slate-900 dark:text-slate-100 transition-colors">
      <div className="flex items-center gap-3">
        <BackLink href="/dashboard/menu" />
        <div>
          <h1 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            Pengaturan Notifikasi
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
