import { Suspense } from 'react';
import BuyTemplate from '../../src/views/BuyTemplate';
import RootLayoutShell from '../shell';

export const metadata = {
  title: 'Complete Order',
  robots: { index: false, follow: false },
};

export default function BuyPage() {
  return (
    <RootLayoutShell>
      <Suspense fallback={null}>
        <BuyTemplate />
      </Suspense>
    </RootLayoutShell>
  );
}
