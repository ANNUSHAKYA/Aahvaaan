'use client';

import React from 'react';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from '../src/context/AuthContext';
import ErrorBoundary from '../src/components/ErrorBoundary';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <ErrorBoundary>{children}</ErrorBoundary>
      <Analytics />
    </AuthProvider>
  );
}
