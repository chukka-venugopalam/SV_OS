import { ImageResponse } from 'next/og';

export const alt = 'SV-OS — know exactly what to learn next';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        background: '#0a0d1f',
        padding: 72,
        color: '#f6f7fb',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="72" height="72" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="9" fill="#3f46d6" />
          <path
            d="M8.5 23 L15 14.5 L23.5 8.5"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="23" r="2.6" fill="#ffffff" />
          <circle cx="15" cy="14.5" r="2.6" fill="#ffffff" />
          <circle cx="23.5" cy="8.5" r="3.6" fill="#ff6224" />
        </svg>
        <div style={{ fontSize: 44, fontWeight: 700 }}>SV-OS</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>
          Know exactly what to learn next.
        </div>
        <div style={{ fontSize: 34, color: '#8f97b3', maxWidth: 900 }}>
          A knowledge graph of computer science, mapped to the tech careers it leads to.
        </div>
      </div>
      <div style={{ display: 'flex', height: 8, width: 240, background: '#ff6224' }} />
    </div>,
    size,
  );
}
