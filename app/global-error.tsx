'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          backgroundColor: '#FAF7F2',
          color: '#3B1810',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <main
          style={{
            maxWidth: '440px',
            width: '100%',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E9D8CC',
            borderRadius: '24px',
            padding: '32px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(81, 45, 56, 0.08)',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#8E7548',
            }}
          >
            Aahvaaan · 500
          </span>
          <h1 style={{ fontSize: '26px', margin: '12px 0 8px', color: '#512D38' }}>
            We&apos;ll be right back
          </h1>
          <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#65575A', margin: '0 0 24px' }}>
            An unexpected error interrupted this page. Please retry or return to the homepage.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                backgroundColor: '#512D38',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '9999px',
                padding: '12px 24px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{
                backgroundColor: '#FFFFFF',
                color: '#512D38',
                border: '1px solid #E9D8CC',
                borderRadius: '9999px',
                padding: '12px 24px',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
