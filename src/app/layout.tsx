import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import PwaInstallModal from '@/components/ui/PwaInstallModal';
import ToastViewport from '@/components/ui/ToastViewport';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const viewport: Viewport = {
  themeColor: '#0F172A',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  title: 'Moneta App - Smart Personal Finance & Expense Tracker',
  description: 'Kelola keuangan pribadi dan catatan pengeluaran dengan cerdas.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/icon-192x192.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning className={`${inter.variable} ${inter.className}`}>
      <body className="bg-slate-200 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased min-h-dvh flex justify-center font-sans">
        <Providers>
          {/* MOBILE FRAME CONTAINER (Terkunci Mobile-Only di Desktop) */}
          <div className="w-full max-w-[430px] min-h-dvh bg-slate-50 dark:bg-slate-950 relative shadow-2xl border-x border-slate-200 dark:border-slate-800 transition-colors duration-200 flex flex-col">
            <ToastViewport />
            {children}
            <PwaInstallModal />
          </div>
        </Providers>
      </body>
    </html>
  );
}