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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://moneta.my.id'),
  title: {
    default: 'Moneta — Catat Keuangan, Anggaran & Tagihan Pribadi Berbasis AI',
    template: '%s | Moneta',
  },
  description:
    'Kelola keuangan pribadi lebih cerdas dengan Moneta. Catat transaksi otomatis pakai AI & scan struk, pantau multi-dompet, batas anggaran, tagihan rutin, utang piutang, notifikasi real-time, hingga ekspor laporan PDF & Excel.',
  keywords: [
    'Moneta',
    'aplikasi pencatat keuangan',
    'pengatur keuangan pribadi',
    'expense tracker indonesia',
    'catat pengeluaran AI',
    'scan struk belanja',
    'anggaran bulanan',
    'pengingat tagihan rutin',
    'catatan utang piutang',
    'PWA keuangan',
  ],
  authors: [{ name: 'Septian Hadi Nugroho', url: 'https://www.linkedin.com/in/septian-hadi-nugroho' }],
  creator: 'Septian Hadi Nugroho',
  publisher: 'Moneta',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: 'https://moneta.my.id',
    siteName: 'Moneta',
    title: 'Moneta — Catat Keuangan, Anggaran & Tagihan Pribadi Berbasis AI',
    description:
      'Catat pemasukan & pengeluaran dalam hitungan detik dengan AI, pantau saldo multi-dompet, batas anggaran, tagihan rutin, dan notifikasi real-time.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Moneta — Smart Personal Finance & Expense Tracker',
    description:
      'Kelola keuangan pribadi lebih cerdas: AI parser, scan struk, multi-dompet, anggaran, tagihan rutin & notifikasi real-time.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Moneta',
  },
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
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Moneta',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web, Android, iOS',
    url: 'https://moneta.my.id',
    description:
      'Aplikasi pencatat keuangan pribadi berbasis AI dengan scan struk, multi-dompet, anggaran bulanan, pengingat tagihan rutin, utang piutang, dan notifikasi real-time.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'IDR',
    },
    author: {
      '@type': 'Person',
      name: 'Septian Hadi Nugroho',
    },
  };

  return (
    <html lang="id" suppressHydrationWarning className={`${inter.variable} ${inter.className}`}>
      <body className="bg-slate-200 dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased min-h-dvh flex justify-center font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          {/* MOBILE FRAME CONTAINER (Terkunci Mobile-Only di Desktop) */}
          <div className="w-full max-w-107.5 min-h-dvh bg-slate-50 dark:bg-slate-950 relative shadow-2xl border-x border-slate-200 dark:border-slate-800 transition-colors duration-200 flex flex-col">
            <ToastViewport />
            {children}
            <PwaInstallModal />
          </div>
        </Providers>
      </body>
    </html>
  );
}