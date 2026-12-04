import api from '@/lib/api';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!isWebPushSupported()) return null;
  const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  await navigator.serviceWorker.ready;
  return registration;
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isWebPushSupported()) return null;
  const registration = await registerServiceWorker();
  if (!registration) return null;
  return registration.pushManager.getSubscription();
}

export async function subscribeBrowserPush(): Promise<{ ok: boolean; message: string }> {
  if (!isWebPushSupported()) {
    return {
      ok: false,
      message: 'Browser ini belum mendukung Web Push Notification (di iOS, install PWA ke Home Screen terlebih dahulu).',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      message: 'Izin notifikasi ditolak oleh browser. Aktifkan izin notifikasi di pengaturan situs.',
    };
  }

  const keyRes = await api.get('/notifications/vapid-public-key');
  const { configured, publicKey } = keyRes.data || {};
  if (!configured || !publicKey) {
    return {
      ok: false,
      message: 'VAPID public key belum dikonfigurasi di backend.',
    };
  }

  const registration = await registerServiceWorker();
  if (!registration) {
    return { ok: false, message: 'Gagal mendaftarkan Service Worker.' };
  }

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });
  }

  const subJson = subscription.toJSON();
  await api.post('/notifications/subscribe', {
    endpoint: subJson.endpoint,
    keys: subJson.keys,
  });

  return { ok: true, message: 'Push notification berhasil diaktifkan di perangkat ini!' };
}

export async function unsubscribeBrowserPush(): Promise<void> {
  const subscription = await getCurrentPushSubscription();
  if (subscription) {
    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();
    await api.post('/notifications/unsubscribe', { endpoint });
  }
}
