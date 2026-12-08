'use client';

/**
 * Last-resort boundary: renders when the root layout itself fails, so it cannot
 * rely on providers, fonts or Tailwind component classes — inline styles only.
 */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0d1f',
          color: '#f6f7fb',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div role="alert" style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 28, margin: '0 0 12px' }}>SV-OS hit a problem</h1>
          <p style={{ color: '#8f97b3', lineHeight: 1.6, margin: '0 0 24px' }}>
            The app failed to start. Reload to try again. Your progress is saved.
          </p>
          <button
            onClick={reset}
            style={{
              background: '#ff6224',
              color: '#0a0d1f',
              border: 0,
              borderRadius: 8,
              padding: '12px 24px',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
