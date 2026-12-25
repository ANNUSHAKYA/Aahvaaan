'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import * as Sentry from '@sentry/nextjs';

export default function AppError({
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
    <div className="min-h-[75vh] bg-[#FAF7F2] px-4 py-20 flex items-center justify-center">
      <div className="max-w-md w-full rounded-3xl border border-[#E9D8CC] bg-white p-8 text-center shadow-sm">
        <span className="inline-block rounded-full bg-[#512D38]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#512D38]">
          Error 500
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold text-[#512D38]">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm text-[#65575A] leading-relaxed">
          We hit a temporary snag loading this page. Your invitation details and drafts remain safe.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] rounded-full bg-[#512D38] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#3D1E28] transition cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center rounded-full border border-[#E9D8CC] bg-white px-6 py-2.5 text-xs font-semibold text-[#512D38] hover:bg-[#FAF7F2] transition"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
