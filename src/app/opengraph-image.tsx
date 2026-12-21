import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Moneta — Smart Personal Finance & Expense Tracker';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #020617 0%, #0f172a 55%, #064e3b 100%)',
          color: '#f8fafc',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '36px',
              fontWeight: 900,
              color: '#ffffff',
            }}
          >
            M
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '34px', fontWeight: 900, letterSpacing: '-0.02em' }}>
              Moneta
            </span>
            <span style={{ fontSize: '18px', color: '#34d399', fontWeight: 700 }}>
              moneta.my.id
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <div
            style={{
              fontSize: '54px',
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
            }}
          >
            Kelola Keuangan Pribadi Lebih Cerdas & Real-Time
          </div>
          <div style={{ fontSize: '24px', color: '#cbd5e1', lineHeight: 1.4 }}>
            Catat transaksi dengan AI & scan struk, pantau multi-dompet, batas anggaran,
            tagihan rutin, hingga notifikasi real-time.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '14px' }}>
          {['AI & Scan Struk', 'Multi-Dompet', 'Notifikasi Real-Time', 'Ekspor PDF & Excel'].map(
            (badge) => (
              <div
                key={badge}
                style={{
                  padding: '10px 20px',
                  borderRadius: '999px',
                  background: 'rgba(16, 185, 129, 0.16)',
                  border: '1px solid rgba(52, 211, 153, 0.4)',
                  color: '#6ee7b7',
                  fontSize: '18px',
                  fontWeight: 700,
                }}
              >
                {badge}
              </div>
            )
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}
