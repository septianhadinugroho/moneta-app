'use client';

import Link from 'next/link';
import { Flame, ShieldCheck, AlertTriangle } from 'lucide-react';
import { formatRupiah } from '@/lib/utils';
import { usePrivacyMode } from '@/lib/privacyMode';

interface DailyBurnRateCardProps {
  totalExpense: number;
  budgets?: any[];
  month?: number;
  year?: number;
}

export default function DailyBurnRateCard({
  totalExpense = 0,
  budgets = [],
  month,
  year,
}: DailyBurnRateCardProps) {
  const [showBalance] = usePrivacyMode();

  const now = new Date();
  const targetMonth = month || now.getMonth() + 1;
  const targetYear = year || now.getFullYear();

  const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
  const isCurrentMonth =
    targetYear === now.getFullYear() && targetMonth === now.getMonth() + 1;

  const daysElapsed = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;
  const daysRemaining = isCurrentMonth ? Math.max(1, daysInMonth - now.getDate() + 1) : 0;

  const dailyBurnRate = totalExpense / daysElapsed;

  const hasBudget = Array.isArray(budgets) && budgets.length > 0;
  const totalBudgetLimit = hasBudget
    ? budgets.reduce((sum, b) => sum + Number(b.limitAmount || 0), 0)
    : 0;
  const totalBudgetSpent = hasBudget
    ? budgets.reduce((sum, b) => sum + Number(b.spentAmount ?? b.spent ?? 0), 0)
    : 0;
  const remainingBudget = totalBudgetLimit - totalBudgetSpent;
  const safeDailySpend =
    hasBudget && isCurrentMonth && daysRemaining > 0
      ? Math.max(0, remainingBudget) / daysRemaining
      : 0;

  const isOverBudget = hasBudget && remainingBudget <= 0;
  const isFastBurn = hasBudget && isCurrentMonth && !isOverBudget && dailyBurnRate > safeDailySpend;

  const statusBadge = !hasBudget
    ? {
        label: isCurrentMonth ? `${daysRemaining} Hari Tersisa` : 'Selesai',
        cls: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
      }
    : isOverBudget
    ? {
        label: 'Melebihi Anggaran',
        cls: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      }
    : isFastBurn
    ? {
        label: 'Perlu Rem',
        cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      }
    : {
        label: 'Ritme Aman',
        cls: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      };

  return (
    <section
      aria-label="Daily Burn Rate"
      className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 font-sans text-slate-900 dark:text-slate-100 transition-colors"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
              Pengeluaran Harian (Burn Rate)
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-300 font-medium truncate">
              {isCurrentMonth
                ? `Hari ke-${daysElapsed} dari ${daysInMonth} • Sisa ${daysRemaining} hari`
                : `Rata-rata selama ${daysInMonth} hari`}
            </p>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded-full text-[9px] font-black border shrink-0 ${statusBadge.cls}`}
        >
          {statusBadge.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-0.5">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 block">
            Rata-rata Harian
          </span>
          <p className="text-sm font-black text-slate-900 dark:text-white truncate">
            {showBalance ? formatRupiah(dailyBurnRate) : '••••••••'}
          </p>
          <span className="text-[9px] text-slate-400 dark:text-slate-400 font-semibold block">
            per hari berjalan
          </span>
        </div>

        {hasBudget ? (
          <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800 space-y-0.5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300 flex items-center gap-1">
              {isOverBudget || isFastBurn ? (
                <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
              ) : (
                <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
              )}
              <span className="truncate">Aman Harian</span>
            </span>
            <p
              className={`text-sm font-black truncate ${
                isOverBudget
                  ? 'text-rose-600 dark:text-rose-400'
                  : isFastBurn
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {showBalance
                ? isCurrentMonth
                  ? formatRupiah(safeDailySpend)
                  : formatRupiah(Math.max(0, remainingBudget))
                : '••••••••'}
            </p>
            <span className="text-[9px] text-slate-400 dark:text-slate-400 font-semibold block truncate">
              {isOverBudget
                ? 'Anggaran habis'
                : `Sisa ${showBalance ? formatRupiah(Math.max(0, remainingBudget)) : '••••'}`}
            </span>
          </div>
        ) : (
          <Link
            href="/dashboard/budgets"
            className="pressable bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 p-3 rounded-xl border border-emerald-200/70 dark:border-emerald-900/50 flex flex-col justify-center transition"
          >
            <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
              Batas Aman Harian
            </span>
            <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/80 font-semibold mt-0.5">
              Atur Anggaran Bulanan →
            </span>
          </Link>
        )}
      </div>
    </section>
  );
}
