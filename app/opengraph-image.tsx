import { ImageResponse } from 'next/og';

export const alt = 'CalcMethods — Computational Methods (ES-201) Visual Studio by Tanmay Jain';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * Generates the OpenGraph social & search preview image for CalcMethods.
 */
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
          backgroundColor: '#14120F',
          color: '#F5EFE4',
          padding: '64px 72px',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '16px',
              backgroundColor: '#F97316',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 17c4-10 10-10 18-10"
                stroke="#0E0D0B"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M7 20L19 4"
                stroke="#0E0D0B"
                strokeOpacity="0.65"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="13" cy="11.5" r="2.3" fill="#0E0D0B" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '36px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              CalcMethods
            </span>
            <span style={{ fontSize: '20px', color: '#A8A090' }}>
              Computational Methods (ES-201)
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '980px' }}>
          <span
            style={{
              fontSize: '56px',
              fontWeight: 700,
              lineHeight: 1.12,
              letterSpacing: '-0.03em',
            }}
          >
            See every root, curve &amp; step before the exam.
          </span>
          <span style={{ fontSize: '26px', color: '#D6CEC0', lineHeight: 1.4 }}>
            Interactive Visualizers · 12 Solved IPU PYQs (2022–2026) · Curated Notes · Mock Exams
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '2px solid #2A251E',
            paddingTop: '24px',
            fontSize: '22px',
            color: '#A8A090',
          }}
        >
          <span>calcmethods.vercel.app</span>
          <span style={{ color: '#FB923C', fontWeight: 600 }}>Built by Tanmay Jain</span>
        </div>
      </div>
    ),
    size
  );
}
