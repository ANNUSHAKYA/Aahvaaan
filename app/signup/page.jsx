import { Suspense } from 'react';
import Signup from '../../src/views/Signup';
import RootLayoutShell from '../shell';

export const metadata = {
  title: 'Create an Account',
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupPage() {
  return (
    <RootLayoutShell>
      <Suspense fallback={null}>
        <Signup />
      </Suspense>
    </RootLayoutShell>
  );
}
