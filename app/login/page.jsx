import { Suspense } from 'react';
import Login from '../../src/views/Login';
import RootLayoutShell from '../shell';

export const metadata = {
  title: 'Sign In',
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return (
    <RootLayoutShell>
      <Suspense fallback={null}>
        <Login />
      </Suspense>
    </RootLayoutShell>
  );
}
