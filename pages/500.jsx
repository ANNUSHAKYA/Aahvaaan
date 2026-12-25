import Head from 'next/head';
import Link from 'next/link';

export default function Custom500() {
  return (
    <>
      <Head>
        <title>500 – Something Went Wrong | Aahvaaan</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main
        style={{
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
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E9D8CC',
            borderRadius: '24px',
            padding: '36px 28px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(81, 45, 56, 0.08)',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              borderRadius: '9999px',
              backgroundColor: 'rgba(81, 45, 56, 0.08)',
              color: '#512D38',
              padding: '6px 14px',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
            }}
          >
            500 · Temporary Error
          </span>
          <h1
            style={{
              fontSize: '28px',
              lineHeight: 1.2,
              margin: '16px 0 10px',
              color: '#512D38',
            }}
          >
            Something went wrong on our side
          </h1>
          <p
            style={{
              fontSize: '14px',
              lineHeight: 1.65,
              color: '#65575A',
              margin: '0 0 24px',
            }}
          >
            Our team has been notified. Your saved drafts and live wedding invitations are unaffected.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/"
              style={{
                backgroundColor: '#512D38',
                color: '#FFFFFF',
                borderRadius: '9999px',
                padding: '12px 24px',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Back to home
            </Link>
            <Link
              href="/contact"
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
              Contact support
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
