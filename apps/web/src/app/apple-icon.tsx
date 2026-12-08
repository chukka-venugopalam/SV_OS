import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: '#3f46d6' }}>
      <svg width="180" height="180" viewBox="0 0 32 32" fill="none">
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
    </div>,
    size,
  );
}
