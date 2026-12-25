import BuyTemplate from '../../src/views/BuyTemplate';
import RootLayoutShell from '../shell';

export const metadata = {
  title: 'Complete Order',
  robots: { index: false, follow: false },
};

export default function BuyPage() {
  return (
    <RootLayoutShell>
      <BuyTemplate />
    </RootLayoutShell>
  );
}
