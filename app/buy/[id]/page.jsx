import BuyTemplate from '../../../src/views/BuyTemplate';
import RootLayoutShell from '../../shell';

export const metadata = {
  title: 'Checkout & Plan Selection',
  robots: { index: false, follow: false },
};

export default function BuyDetailPage() {
  return (
    <RootLayoutShell>
      <BuyTemplate />
    </RootLayoutShell>
  );
}
