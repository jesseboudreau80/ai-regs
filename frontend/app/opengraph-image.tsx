import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: '#1A1A18',
          padding: '64px',
          fontFamily: 'system-ui, -apple-system, sans-serif',
        }}
      >
        {/* Brand row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '48px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '12px',
              background: '#22c55e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ display: 'flex', width: '28px', height: '28px', background: '#1A1A18', borderRadius: '4px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', color: '#ffffff', fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              AI Regulatory
              <span style={{ color: '#22c55e' }}>.</span>
            </div>
            <div style={{ display: 'flex', color: '#64748b', fontSize: '11px', letterSpacing: '0.12em' }}>
              TRACKER
            </div>
          </div>
        </div>

        {/* Headline block */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'center' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              color: '#ffffff',
              fontSize: '54px',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              marginBottom: '24px',
              maxWidth: '800px',
            }}
          >
            <div style={{ display: 'flex' }}>Track Every AI Law.</div>
            <div style={{ display: 'flex', color: '#22c55e' }}>Before It Applies to You.</div>
          </div>
          <div
            style={{
              display: 'flex',
              color: 'rgba(250,250,247,0.55)',
              fontSize: '22px',
              lineHeight: 1.5,
              maxWidth: '700px',
            }}
          >
            42+ frameworks · 7 regions · Daily briefings · Instant regulatory Q&A
          </div>
        </div>

        {/* Stats strip */}
        <div
          style={{
            display: 'flex',
            gap: '48px',
            paddingTop: '32px',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {[
            { num: '42+', label: 'Frameworks' },
            { num: '28',  label: 'Enacted Laws' },
            { num: '7',   label: 'Regions' },
            { num: '3×',  label: 'Daily Analysis' },
          ].map(({ num, label }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', color: '#22c55e', fontSize: '30px', fontWeight: 800, lineHeight: 1 }}>{num}</div>
              <div style={{ display: 'flex', color: 'rgba(250,250,247,0.4)', fontSize: '13px', letterSpacing: '0.04em' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
