'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

export type AppNotificationType =
  | 'TRANSACTION'
  | 'BUDGET'
  | 'BILL'
  | 'DEBT'
  | 'SUMMARY'
  | 'SYSTEM';

export interface AppNotification {
  id: number;
  userId: number;
  type: AppNotificationType;
  title: string;
  message: string;
  isRead: boolean;
  actionUrl?: string | null;
  metadata?: Record<string, any> | null;
  createdAt: string;
}

interface NotificationContextValue {
  unreadCount: number;
  setUnreadCount: React.Dispatch<React.SetStateAction<number>>;
  refreshUnreadCount: () => Promise<void>;
  subscribeNewNotification: (cb: (notif: AppNotification) => void) => () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

function getSocketOrigin(): string {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';
  try {
    const parsed = new URL(apiBase);
    return parsed.origin;
  } catch {
    return apiBase.replace(/\/api\/?$/, '') || 'http://localhost:3000';
  }
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const listenersRef = useRef<Set<(notif: AppNotification) => void>>(new Set());
  const socketRef = useRef<Socket | null>(null);

  const refreshUnreadCount = useCallback(async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;
    try {
      const res = await api.get('/notifications/unread-count');
      if (typeof res.data?.unreadCount === 'number') {
        setUnreadCount(res.data.unreadCount);
      }
    } catch {
      // Ignore silent polling errors
    }
  }, []);

  const subscribeNewNotification = useCallback((cb: (notif: AppNotification) => void) => {
    listenersRef.current.add(cb);
    return () => {
      listenersRef.current.delete(cb);
    };
  }, []);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (!token) return;

    refreshUnreadCount();

    const socket = io(getSocketOrigin(), {
      path: '/api/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on(
      'notification:new',
      (payload: { notification?: AppNotification; unreadCount?: number }) => {
        if (typeof payload?.unreadCount === 'number') {
          setUnreadCount(payload.unreadCount);
        } else {
          setUnreadCount((prev) => prev + 1);
        }

        if (payload?.notification) {
          const notif = payload.notification;
          listenersRef.current.forEach((cb) => cb(notif));

          if (notif.type === 'BUDGET' || notif.type === 'DEBT') {
            toast.info(`${notif.title}`);
          } else {
            toast.success(`${notif.title}`);
          }
        }
      }
    );

    socket.on('notification:unread-count', (payload: { unreadCount?: number }) => {
      if (typeof payload?.unreadCount === 'number') {
        setUnreadCount(payload.unreadCount);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [refreshUnreadCount]);

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        setUnreadCount,
        refreshUnreadCount,
        subscribeNewNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    return {
      unreadCount: 0,
      setUnreadCount: (() => {}) as React.Dispatch<React.SetStateAction<number>>,
      refreshUnreadCount: async () => {},
      subscribeNewNotification: () => () => {},
    };
  }
  return ctx;
}
