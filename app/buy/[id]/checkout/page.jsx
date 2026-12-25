import BuyTemplate from '../../../../src/views/BuyTemplate';
import RootLayoutShell from '../../../shell';

export const metadata = {
  title: 'Payment Checkout',
  robots: { index: false, follow: false },
};

export default function BuyCheckoutPage() {
  return (
    <RootLayoutShell>
      <BuyTemplate />
    </RootLayoutShell>
  );
}
