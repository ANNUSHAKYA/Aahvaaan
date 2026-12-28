'use client';

import React from 'react';
import { AuthProvider } from '../src/context/AuthContext';
import ErrorBoundary from '../src/components/ErrorBoundary';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <ErrorBoundary>{children}</ErrorBoundary>
    </AuthProvider>
  );
}
