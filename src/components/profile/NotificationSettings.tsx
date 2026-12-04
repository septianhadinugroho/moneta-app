'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Loader2, Send } from 'lucide-react';
import api from '@/lib/api';
import {
  getCurrentPushSubscription,
  isWebPushSupported,
  subscribeBrowserPush,
  unsubscribeBrowserPush,
} from '@/lib/pushClient';

export default function NotificationSettings() {
  const [supported, setSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [pushConfigured, setPushConfigured] = useState(true);
  const [notifyTransactions, setNotifyTransactions] = useState(true);
  const [notifyBills, setNotifyBills] = useState(true);
  const [notifyBudgets, setNotifyBudgets] = useState(true);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    const init = async () => {
      const canPush = isWebPushSupported();
      setSupported(canPush);

      try {
        const [prefRes, currentSub] = await Promise.all([
          api.get('/notifications/preferences'),
          canPush ? getCurrentPushSubscription() : Promise.resolve(null),
        ]);

        const prefs = prefRes.data?.data || {};
        setNotifyTransactions(prefs.notifyTransactions ?? true);
        setNotifyBills(prefs.notifyBills ?? true);
        setNotifyBudgets(prefs.notifyBudgets ?? true);
        setPushConfigured(prefs.pushConfigured ?? false);
        setIsSubscribed(Boolean(currentSub));
      } catch (err) {
        console.error('Gagal memuat preferensi notifikasi:', err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const handleToggleDevicePush = async () => {
    setActionLoading(true);
    setStatusMessage('');
    setStatusError('');

    try {
      if (isSubscribed) {
        await unsubscribeBrowserPush();
        setIsSubscribed(false);
        setStatusMessage('Notifikasi push di perangkat ini dimatikan.');
      } else {
        const res = await subscribeBrowserPush();
        if (res.ok) {
          setIsSubscribed(true);
          setStatusMessage(res.message);
        } else {
          setStatusError(res.message);
        }
      }
    } catch (err: any) {
      setStatusError(err.response?.data?.message || 'Gagal mengatur push notification.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePreference = async (
    key: 'notifyTransactions' | 'notifyBills' | 'notifyBudgets',
    nextVal: boolean
  ) => {
    setStatusMessage('');
    setStatusError('');
    if (key === 'notifyTransactions') setNotifyTransactions(nextVal);
    else if (key === 'notifyBills') setNotifyBills(nextVal);
    else setNotifyBudgets(nextVal);

    try {
      await api.put('/notifications/preferences', { [key]: nextVal });
    } catch (err: any) {
      if (key === 'notifyTransactions') setNotifyTransactions(!nextVal);
      else if (key === 'notifyBills') setNotifyBills(!nextVal);
      else setNotifyBudgets(!nextVal);
      setStatusError(err.response?.data?.message || 'Gagal menyimpan preferensi.');
    }
  };

  const handleTestNotification = async () => {
    setTesting(true);
    setStatusMessage('');
    setStatusError('');
    try {
      const res = await api.post('/notifications/test');
      setStatusMessage(res.data?.message || 'Notifikasi uji terkirim!');
    } catch (err: any) {
      setStatusError(err.response?.data?.message || 'Gagal mengirim notifikasi uji.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 transition-colors">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          Notifikasi Push Real-Time
        </h2>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
            isSubscribed
              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          {isSubscribed ? 'Aktif' : 'Nonaktif'}
        </span>
      </div>

      {statusMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-xs rounded-xl font-medium">
          {statusMessage}
        </div>
      )}

      {statusError && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 text-xs rounded-xl font-medium">
          {statusError}
        </div>
      )}

      {loading ? (
        <div className="py-4 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="space-y-3">
          {!pushConfigured && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-2.5 rounded-xl font-semibold">
              Server belum memiliki VAPID keys (`VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY`).
            </p>
          )}

          <div className="flex items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white">Perangkat Ini</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-300 font-medium">
                {supported
                  ? 'Terima push notif meski aplikasi ditutup'
                  : 'Browser ini tidak mendukung Web Push'}
              </p>
            </div>
            <button
              type="button"
              disabled={!supported || actionLoading || !pushConfigured}
              onClick={handleToggleDevicePush}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 ${
                isSubscribed
                  ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {actionLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isSubscribed ? (
                <BellOff className="w-3.5 h-3.5" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
              <span>{isSubscribed ? 'Matikan' : 'Aktifkan'}</span>
            </button>
          </div>

          <label className="flex items-center justify-between gap-3 px-1 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Pengingat Tagihan & Jatuh Tempo Utang
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Kirim notif harian saat tagihan rutin atau utang/piutang mendekati jatuh tempo
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyBills}
              onChange={(e) => handleTogglePreference('notifyBills', e.target.checked)}
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 px-1 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Peringatan Anggaran (80% & Over-Budget)
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Kirim notif saat pengeluaran kategori mencapai 80% atau melebihi batas anggaran
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyBudgets}
              onChange={(e) => handleTogglePreference('notifyBudgets', e.target.checked)}
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 px-1 cursor-pointer">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Notif Transaksi Pemasukan & Pengeluaran
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                Kirim notif setiap ada transaksi baru tercatat
              </p>
            </div>
            <input
              type="checkbox"
              checked={notifyTransactions}
              onChange={(e) => handleTogglePreference('notifyTransactions', e.target.checked)}
              className="w-4 h-4 accent-emerald-600 cursor-pointer"
            />
          </label>

          {isSubscribed && (
            <button
              type="button"
              onClick={handleTestNotification}
              disabled={testing}
              className="w-full py-2.5 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{testing ? 'Mengirim...' : 'Kirim Notifikasi Uji'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
