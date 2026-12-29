'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BellRing,
  CheckCheck,
  SlidersHorizontal,
  Check,
  ArrowLeftRight,
  Target,
  CreditCard,
  HandCoins,
  BarChart3,
  ChevronRight,
  BellOff,
  Trash2,
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';
import BackLink from '@/components/ui/BackLink';
import NotificationDetailModal from '@/components/modals/NotificationDetailModal';
import ConfirmModal from '@/components/modals/ConfirmModal';
import {
  AppNotification,
  AppNotificationType,
  useNotifications,
} from '@/components/providers/NotificationProvider';

type FilterKey = 'ALL' | 'UNREAD' | AppNotificationType;

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: 'ALL', label: 'Semua' },
  { key: 'UNREAD', label: 'Belum Dibaca' },
  { key: 'TRANSACTION', label: 'Transaksi' },
  { key: 'BUDGET', label: 'Anggaran' },
  { key: 'BILL', label: 'Tagihan' },
  { key: 'DEBT', label: 'Utang' },
  { key: 'SUMMARY', label: 'Ringkasan' },
];

const TYPE_STYLE: Record<
  AppNotificationType,
  { icon: React.ComponentType<{ className?: string }>; bg: string }
> = {
  TRANSACTION: {
    icon: ArrowLeftRight,
    bg: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
  },
  BUDGET: {
    icon: Target,
    bg: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
  },
  BILL: {
    icon: CreditCard,
    bg: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400',
  },
  DEBT: {
    icon: HandCoins,
    bg: 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400',
  },
  SUMMARY: {
    icon: BarChart3,
    bg: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
  },
  SYSTEM: {
    icon: BellRing,
    bg: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  },
};

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Baru saja';
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return new Date(isoDate).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

export default function NotificationsPage() {
  const router = useRouter();
  const { unreadCount, setUnreadCount, subscribeNewNotification } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<FilterKey>('ALL');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<AppNotification | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showClearReadConfirm, setShowClearReadConfirm] = useState(false);
  const [clearingRead, setClearingRead] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { limit: 60 };
      if (activeFilter === 'UNREAD') {
        params.unreadOnly = 'true';
      } else if (activeFilter !== 'ALL') {
        params.type = activeFilter;
      }

      const res = await api.get('/notifications', { params });
      setNotifications(res.data?.data || []);
      if (typeof res.data?.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
    } catch {
      toast.error('Gagal memuat daftar notifikasi');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, setUnreadCount]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const unsubscribe = subscribeNewNotification((incoming) => {
      setNotifications((prev) => {
        if (prev.some((n) => n.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
    });
    return unsubscribe;
  }, [subscribeNewNotification]);

  const displayedNotifications = useMemo(() => {
    if (activeFilter === 'ALL') return notifications;
    if (activeFilter === 'UNREAD') return notifications.filter((n) => !n.isRead);
    return notifications.filter((n) => n.type === activeFilter);
  }, [notifications, activeFilter]);

  const handleOpenNotification = async (notif: AppNotification) => {
    if (!notif.isRead) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? { ...item, isRead: true } : item))
      );
      try {
        const res = await api.patch(`/notifications/${notif.id}/read`);
        if (typeof res.data?.unreadCount === 'number') {
          setUnreadCount(res.data.unreadCount);
        } else {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
      } catch {
        // Ignore silent read error
      }
    }

    const txId = notif.metadata?.transactionId;
    const targetUrl =
      notif.type === 'TRANSACTION' && txId
        ? `/dashboard/transactions/${txId}`
        : notif.actionUrl;

    if (targetUrl) {
      router.push(targetUrl);
      return;
    }

    setSelectedNotification(notif);
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
      toast.success('Semua notifikasi ditandai dibaca');
    } catch {
      toast.error('Gagal menandai semua notifikasi');
    } finally {
      setMarkingAll(false);
    }
  };

  const hasReadNotifications = useMemo(
    () => notifications.some((n) => n.isRead),
    [notifications]
  );

  const handleConfirmClearRead = async () => {
    if (clearingRead) return;
    setClearingRead(true);
    try {
      const res = await api.delete('/notifications/read');
      setNotifications((prev) => prev.filter((n) => !n.isRead));
      if (typeof res.data?.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
      setShowClearReadConfirm(false);
      toast.success(res.data?.message || 'Notifikasi terbaca dibersihkan');
    } catch {
      toast.error('Gagal membersihkan notifikasi terbaca');
    } finally {
      setClearingRead(false);
    }
  };

  const handleConfirmDeleteNotification = async () => {
    if (!deleteTargetId || deleting) return;
    setDeleting(true);
    try {
      const res = await api.delete(`/notifications/${deleteTargetId}`);
      setNotifications((prev) => prev.filter((n) => n.id !== deleteTargetId));
      if (typeof res.data?.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
      if (selectedNotification?.id === deleteTargetId) {
        setSelectedNotification(null);
      }
      setDeleteTargetId(null);
      toast.success('Notifikasi dihapus');
    } catch {
      toast.error('Gagal menghapus notifikasi');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-4 space-y-4 font-sans text-slate-900 dark:text-slate-100 transition-colors">
      {/* HEADER */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <BackLink href="/dashboard" />
          <div className="min-w-0">
            <h1 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">Notifikasi</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black leading-none">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 font-medium truncate">
              Kotak masuk aktivitas & pengingat real-time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              aria-label="Filter & Aksi Notifikasi"
              title="Filter & Aksi Notifikasi"
              className={`pressable relative p-2 rounded-xl border transition cursor-pointer ${
                activeFilter !== 'ALL' || isFilterOpen
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {activeFilter !== 'ALL' && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white dark:border-slate-900" />
              )}
            </button>

            {isFilterOpen && (
              <div className="motion-dropdown origin-top-right absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-40 space-y-1">
                <p className="px-2.5 pt-1 pb-0.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400">
                  Filter Notifikasi
                </p>
                <div className="space-y-0.5">
                  {FILTER_OPTIONS.map((opt) => {
                    const isActive = activeFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => {
                          setActiveFilter(opt.key);
                          setIsFilterOpen(false);
                        }}
                        className={`pressable w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                          isActive
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>

                {(unreadCount > 0 || hasReadNotifications) && (
                  <div className="pt-1 border-t border-slate-100 dark:border-slate-800 space-y-0.5">
                    <p className="px-2.5 pt-1 pb-0.5 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-400">
                      Aksi
                    </p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsFilterOpen(false);
                          handleMarkAllRead();
                        }}
                        disabled={markingAll}
                        className="pressable w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-extrabold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition cursor-pointer disabled:opacity-50"
                      >
                        <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>Tandai Semua Dibaca</span>
                      </button>
                    )}
                    {hasReadNotifications && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsFilterOpen(false);
                          setShowClearReadConfirm(true);
                        }}
                        className="pressable w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-extrabold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Hapus yang Dibaca</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3">
          {/* DAFTAR NOTIFIKASI */}
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 flex items-start gap-3 animate-pulse"
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-2/3 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayedNotifications.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-8 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <BellOff className="w-5 h-5" />
              </div>
              <p className="text-xs font-black text-slate-800 dark:text-white">
                Belum Ada Notifikasi
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {activeFilter === 'ALL'
                  ? 'Notifikasi transaksi, batas anggaran, dan pengingat tagihan akan muncul di sini secara real-time.'
                  : 'Tidak ada notifikasi pada kategori filter ini.'}
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800/80 shadow-2xs overflow-hidden">
              {displayedNotifications.map((notif, idx) => {
                const style = TYPE_STYLE[notif.type] || TYPE_STYLE.SYSTEM;
                const Icon = style.icon;
                return (
                  <div
                    key={notif.id}
                    onClick={() => handleOpenNotification(notif)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') handleOpenNotification(notif);
                    }}
                    style={{ '--stagger-index': Math.min(idx, 8) } as React.CSSProperties}
                    className={`motion-stagger pressable w-full text-left p-3.5 flex items-start gap-3 transition cursor-pointer ${
                      notif.isRead
                        ? 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        : 'bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/35'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 relative ${style.bg}`}>
                      <Icon className="w-4 h-4" />
                      {!notif.isRead && (
                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white dark:border-slate-900" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs truncate ${
                            notif.isRead
                              ? 'font-bold text-slate-800 dark:text-slate-200'
                              : 'font-black text-slate-900 dark:text-white'
                          }`}
                        >
                          {notif.title}
                        </p>
                        <span className="text-[10px] text-slate-400 dark:text-slate-400 font-semibold shrink-0">
                          {formatRelativeTime(notif.createdAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-300 font-medium line-clamp-2">
                        {notif.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 self-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTargetId(notif.id);
                        }}
                        aria-label="Hapus Notifikasi"
                        title="Hapus Notifikasi"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      <NotificationDetailModal
        notification={selectedNotification}
        onClose={() => setSelectedNotification(null)}
        onDelete={(id) => setDeleteTargetId(id)}
        onNavigate={(url) => {
          setSelectedNotification(null);
          router.push(url);
        }}
      />

      <ConfirmModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleConfirmDeleteNotification}
        title="Hapus Notifikasi?"
        description="Notifikasi ini akan dihapus permanen dari kotak masuk Anda."
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        variant="danger"
        loading={deleting}
      />

      <ConfirmModal
        isOpen={showClearReadConfirm}
        onClose={() => setShowClearReadConfirm(false)}
        onConfirm={handleConfirmClearRead}
        title="Hapus Notifikasi Terbaca?"
        description="Semua notifikasi yang sudah dibaca akan dihapus permanen. Notifikasi yang belum dibaca tetap disimpan."
        confirmLabel="Ya, Bersihkan"
        cancelLabel="Batal"
        variant="danger"
        loading={clearingRead}
      />
    </div>
  );
}
