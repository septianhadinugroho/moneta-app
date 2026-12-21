'use client';

import {
  X,
  ArrowUpRight,
  Trash2,
  ArrowLeftRight,
  Target,
  CreditCard,
  HandCoins,
  BarChart3,
  BellRing,
  Clock,
} from 'lucide-react';
import { AppNotification, AppNotificationType } from '@/components/providers/NotificationProvider';

interface NotificationDetailModalProps {
  notification: AppNotification | null;
  onClose: () => void;
  onDelete: (id: number) => void;
  onNavigate: (url: string) => void;
}

const TYPE_META: Record<
  AppNotificationType,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  TRANSACTION: {
    label: 'Transaksi',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: ArrowLeftRight,
  },
  BUDGET: {
    label: 'Anggaran',
    badgeClass:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: Target,
  },
  BILL: {
    label: 'Tagihan',
    badgeClass:
      'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    icon: CreditCard,
  },
  DEBT: {
    label: 'Utang & Piutang',
    badgeClass:
      'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    icon: HandCoins,
  },
  SUMMARY: {
    label: 'Ringkasan',
    badgeClass:
      'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    icon: BarChart3,
  },
  SYSTEM: {
    label: 'Sistem',
    badgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    icon: BellRing,
  },
};

function formatCurrency(value: unknown): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return '-';
  return `Rp ${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Math.round(num))}`;
}

export default function NotificationDetailModal({
  notification,
  onClose,
  onDelete,
  onNavigate,
}: NotificationDetailModalProps) {
  if (!notification) return null;

  const metaInfo = TYPE_META[notification.type] || TYPE_META.SYSTEM;
  const TypeIcon = metaInfo.icon;
  const metadata = notification.metadata || {};

  const formattedDate = new Date(notification.createdAt).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const detailRows: { label: string; value: string }[] = [];
  if (metadata.amount !== undefined && metadata.amount !== null) {
    detailRows.push({ label: 'Nominal', value: formatCurrency(metadata.amount) });
  }
  if (metadata.remainingAmount !== undefined && metadata.remainingAmount !== null) {
    detailRows.push({ label: 'Sisa Tagihan', value: formatCurrency(metadata.remainingAmount) });
  }
  if (metadata.categoryName) {
    detailRows.push({ label: 'Kategori', value: String(metadata.categoryName) });
  }
  if (metadata.walletName) {
    detailRows.push({
      label: metadata.destinationWalletName ? 'Dari Dompet' : 'Dompet',
      value: String(metadata.walletName),
    });
  }
  if (metadata.destinationWalletName) {
    detailRows.push({ label: 'Ke Dompet', value: String(metadata.destinationWalletName) });
  }
  if (metadata.percentage !== undefined && metadata.percentage !== null) {
    detailRows.push({ label: 'Pemakaian Anggaran', value: `${metadata.percentage}%` });
  }
  if (metadata.spent !== undefined && metadata.limit !== undefined) {
    detailRows.push({
      label: 'Realisasi / Batas',
      value: `${formatCurrency(metadata.spent)} / ${formatCurrency(metadata.limit)}`,
    });
  }
  if (metadata.personName) {
    detailRows.push({ label: 'Pihak Terkait', value: String(metadata.personName) });
  }
  if (metadata.daysLeft !== undefined && metadata.daysLeft !== null) {
    detailRows.push({
      label: 'Jatuh Tempo',
      value: metadata.daysLeft === 0 ? 'Hari ini' : `${metadata.daysLeft} hari lagi`,
    });
  }
  if (metadata.income !== undefined && metadata.expense !== undefined) {
    detailRows.push({ label: 'Pemasukan', value: `+${formatCurrency(metadata.income)}` });
    detailRows.push({ label: 'Pengeluaran', value: `-${formatCurrency(metadata.expense)}` });
  }

  return (
    <div className="fixed inset-0 z-100 bg-slate-950/75 backdrop-blur-xs motion-backdrop flex items-center justify-center p-4 font-sans text-slate-900 dark:text-slate-100">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-5 space-y-4 border border-slate-100 dark:border-slate-800 shadow-2xl motion-modal">
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${metaInfo.badgeClass}`}
          >
            <TypeIcon className="w-3 h-3" />
            {metaInfo.label}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TITLE & MESSAGE */}
        <div className="space-y-1.5">
          <h3 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
            {notification.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            {notification.message}
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-400 font-semibold flex items-center gap-1 pt-0.5">
            <Clock className="w-3 h-3" />
            {formattedDate} WIB
          </p>
        </div>

        {/* METADATA DETAIL */}
        {detailRows.length > 0 && (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 rounded-2xl p-3 space-y-2">
            {detailRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">{row.label}</span>
                <span className="font-extrabold text-slate-900 dark:text-white text-right">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ACTIONS */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onDelete(notification.id)}
            className="px-3 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 text-xs font-extrabold flex items-center justify-center gap-1.5 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>

          {notification.actionUrl ? (
            <button
              type="button"
              onClick={() => onNavigate(notification.actionUrl!)}
              className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <span>Buka Halaman Terkait</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-3 bg-slate-900 dark:bg-slate-800 text-white rounded-xl text-xs font-black transition cursor-pointer"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
