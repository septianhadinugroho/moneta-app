'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNotifications } from '@/components/providers/NotificationProvider';

export default function Header() {
  const pathname = usePathname();
  const { unreadCount } = useNotifications();
  const [user, setUser] = useState<any>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const avatarUrl = user?.avatar || user?.picture;

  return (
    <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 transition-colors duration-200">
      <div className="w-full px-4 h-14 flex items-center justify-between">
        
        {/* LOGO MONETA */}
        <Link href="/dashboard" className="flex items-center space-x-2 group">
          <Image
            src="/icon-512x512.png"
            alt="Moneta Logo"
            width={28}
            height={28}
            className="w-7 h-7 object-contain group-hover:scale-105 transition-transform"
            priority
          />
          <span className="font-extrabold text-slate-900 dark:text-white tracking-tight text-base">Moneta</span>
        </Link>

        {/* UTILITY ACTIONS */}
        <div className="flex items-center space-x-2">
          <Link
            href="/dashboard/notifications"
            aria-label="Pusat Notifikasi"
            title="Pusat Notifikasi"
            className={`pressable relative p-2 rounded-xl transition-all border shadow-xs ${
              pathname === '/dashboard/notifications'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Bell className="w-4 h-4 stroke-[2.3]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-xs leading-none">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </Link>

          <Link 
            href="/dashboard/profile" 
            aria-label="Profil Pengguna"
            className="flex items-center"
          >
            {avatarUrl && !imgError ? (
              <Image
                src={avatarUrl}
                alt={user?.name || 'User Avatar'}
                width={32}
                height={32}
                onError={() => setImgError(true)}
                className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-700 object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-black text-xs flex items-center justify-center shadow-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </Link>
        </div>

      </div>
    </header>
  );
}