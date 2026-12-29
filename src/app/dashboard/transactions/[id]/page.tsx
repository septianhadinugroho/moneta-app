'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Trash2,
  Wallet,
  Tag,
  Calendar,
  Clock,
  Edit2,
  ArrowDownRight,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowRightLeft,
  Info,
  AlertCircle,
} from 'lucide-react';
import api from '@/lib/api';
import { formatRupiah } from '@/lib/utils';
import { toast } from '@/lib/toast';
import { emitDashboardRefresh } from '@/lib/refreshBus';
import BackLink from '@/components/ui/BackLink';
import CategoryIcon from '@/components/ui/CategoryIcon';
import ConfirmModal from '@/components/modals/ConfirmModal';
import EditTransactionModal from '@/components/modals/EditTransactionModal';

export default function TransactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || '');

  const [transaction, setTransaction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setNotFoundError(false);
    try {
      const res = await api.get(`/transactions/${id}`);
      setTransaction(res.data?.data || null);
    } catch {
      setNotFoundError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleDelete = async () => {
    if (!transaction || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/transactions/${transaction.id}`);
      setShowConfirm(false);
      toast.success('Transaksi berhasil dihapus');
      emitDashboardRefresh();
      router.replace('/dashboard/transactions');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Gagal menghapus transaksi');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-5 space-y-4 font-sans">
        <div className="flex items-center gap-3">
          <BackLink href="/dashboard/transactions" />
          <div className="h-4 w-36 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-4 animate-pulse">
          <div className="h-6 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
          <div className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-800/80" />
          <div className="space-y-2.5">
            <div className="h-4 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-5/6 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-4/6 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundError || !transaction) {
    return (
      <div className="p-4 sm:p-5 space-y-4 font-sans text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-3">
          <BackLink href="/dashboard/transactions" />
          <h1 className="text-base font-black text-slate-900 dark:text-white">Detail Transaksi</h1>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200/80 dark:border-slate-800 text-center space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-500 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="text-sm font-black text-slate-900 dark:text-white">
            Transaksi Tidak Ditemukan
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Transaksi ini mungkin sudah dihapus atau Anda tidak memiliki akses.
          </p>
        </div>
      </div>
    );
  }

  const txType = String(transaction.type || '').toUpperCase();
  const isIncome = txType === 'INCOME';
  const isTransfer = txType === 'TRANSFER';

  const isSystemManaged =
    transaction?.subscriptionPayment ||
    transaction?.description?.startsWith('Pembayaran Tagihan:') ||
    transaction?.description?.startsWith('Pinjaman') ||
    transaction?.description?.startsWith('Pelunasan piutang') ||
    transaction?.description?.startsWith('Pembayaran utang');

  const rawDate = transaction.date || transaction.transactionDate || transaction.createdAt;
  const txDate = rawDate ? new Date(rawDate) : new Date();

  const formattedDate = txDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime =
    txDate.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB';

  return (
    <div className="p-4 sm:p-5 space-y-4 font-sans text-slate-900 dark:text-slate-100 transition-colors">
      {/* HEADER */}
      <div
        style={{ '--stagger-index': 0 } as React.CSSProperties}
        className="motion-stagger flex items-center gap-3"
      >
        <BackLink href="/dashboard/transactions" />
        <div>
          <h1 className="text-base font-black text-slate-900 dark:text-white">Detail Transaksi</h1>
          <p className="text-[11px] text-slate-500 dark:text-slate-300 font-medium">
            Rincian lengkap catatan keuangan
          </p>
        </div>
      </div>

      {/* HERO CARD */}
      <div
        style={{ '--stagger-index': 1 } as React.CSSProperties}
        className="motion-stagger bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <span
            className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full tracking-wider uppercase border ${
              isTransfer
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                : isIncome
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800'
            }`}
          >
            {isTransfer ? 'Transfer Internal' : isIncome ? 'Pemasukan' : 'Pengeluaran'}
          </span>

          {transaction.category?.icon ? (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-2xs"
              style={{ backgroundColor: transaction.category?.color || '#64748b' }}
            >
              <CategoryIcon name={transaction.category.icon} className="w-4 h-4" />
            </div>
          ) : (
            <div
              className={`p-2 rounded-xl ${
                isTransfer
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  : isIncome
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
              }`}
            >
              {isTransfer ? (
                <ArrowRightLeft className="w-4 h-4" />
              ) : isIncome ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownLeft className="w-4 h-4" />
              )}
            </div>
          )}
        </div>

        <div className="text-center space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white wrap-break-word">
            {isTransfer
              ? `${transaction.wallet?.name || 'Dompet'} ➔ ${transaction.destinationWallet?.name || 'Tujuan'}`
              : transaction.category?.name || transaction.description || 'Transaksi'}
          </h2>
          <div className="bg-slate-50 dark:bg-slate-800/60 py-4 px-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-300 uppercase tracking-wider">
              Nominal Transaksi
            </p>
            <p
              className={`text-2xl font-black mt-0.5 tracking-tight ${
                isTransfer
                  ? 'text-slate-700 dark:text-slate-200'
                  : isIncome
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {isTransfer ? '' : isIncome ? '+' : '-'}
              {formatRupiah(transaction.amount)}
            </p>
          </div>
        </div>
      </div>

      {/* RINCIAN CARD */}
      <div
        style={{ '--stagger-index': 2 } as React.CSSProperties}
        className="motion-stagger bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3 text-xs"
      >
        <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 font-medium">
            <Wallet className="w-4 h-4 text-slate-400 dark:text-slate-300" />
            {isTransfer ? 'Dari Dompet (Asal)' : 'Sumber Dompet'}
          </span>
          <span className="font-extrabold text-slate-900 dark:text-white">
            {transaction.wallet?.name || 'Dompet'}
          </span>
        </div>

        {isTransfer && (
          <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-2 font-medium">
              <ArrowDownRight className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              Ke Dompet (Tujuan)
            </span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
              {transaction.destinationWallet?.name || 'Dompet Tujuan'}
            </span>
          </div>
        )}

        {!isTransfer && (
          <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-2 font-medium">
              <Tag className="w-4 h-4 text-slate-400 dark:text-slate-300" /> Kategori
            </span>
            <span className="font-extrabold text-slate-900 dark:text-white">
              {transaction.category?.name || transaction.description || 'Lain-lain'}
            </span>
          </div>
        )}

        <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 font-medium">
            <Calendar className="w-4 h-4 text-slate-400 dark:text-slate-300" /> Tanggal Catat
          </span>
          <span className="font-extrabold text-slate-900 dark:text-white">{formattedDate}</span>
        </div>

        <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-2 font-medium">
            <Clock className="w-4 h-4 text-slate-400 dark:text-slate-300" /> Waktu
          </span>
          <span className="font-extrabold text-slate-900 dark:text-white">{formattedTime}</span>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <span className="text-slate-600 dark:text-slate-300 font-medium block">Catatan</span>
          <p className="font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800 wrap-break-word leading-relaxed">
            {transaction?.notes || transaction?.description || 'Tidak ada catatan.'}
          </p>
        </div>
      </div>

      {/* AKSI */}
      <div
        style={{ '--stagger-index': 3 } as React.CSSProperties}
        className="motion-stagger space-y-2"
      >
        {isSystemManaged ? (
          <>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/80 rounded-2xl flex items-start gap-2 text-[11px] text-amber-800 dark:text-amber-300 font-bold">
              <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <span>
                Transaksi ini dikelola otomatis oleh sistem (Tagihan / Utang). Edit nominal dilakukan melalui menu dasbor terkait.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              className="pressable w-full py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-extrabold rounded-2xl transition border border-rose-200/80 dark:border-rose-900/60 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus Transaksi & Batalkan Record</span>
            </button>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              className="pressable py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-extrabold rounded-2xl transition border border-rose-200/80 dark:border-rose-900/60 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Hapus</span>
            </button>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="pressable py-3 bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-extrabold rounded-2xl transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Edit2 className="w-4 h-4" />
              <span>Edit Transaksi</span>
            </button>
          </div>
        )}
      </div>

      {/* MODAL KONFIRMASI HAPUS */}
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Hapus Transaksi?"
        message="Transaksi ini akan dihapus permanen, saldo dompet dan status terikat akan disesuaikan kembali."
        loading={deleting}
      />

      {/* MODAL EDIT */}
      {editing && (
        <EditTransactionModal
          isOpen={editing}
          onClose={() => setEditing(false)}
          transaction={transaction}
          onSuccess={() => {
            fetchDetail();
            emitDashboardRefresh();
          }}
        />
      )}
    </div>
  );
}
