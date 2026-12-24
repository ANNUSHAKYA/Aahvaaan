import Invitations from '../../src/views/Invitations';
import RootLayoutShell from '../shell';
import { commonPlanFeatures, plans } from '../../lib/siteConfig';

export const metadata = {
  title: 'Wedding Invitation Designs & Themes',
  description: `Explore digital wedding invitation designs from ${plans.starter.priceDisplay}. Every plan includes all designs, ${commonPlanFeatures.reveal.toLowerCase()}, curated music, ${commonPlanFeatures.hindiToggle} toggle, maps & RSVP dashboard.`,
  alternates: {
    canonical: '/templates',
  },
};

export default function TemplatesPage() {
  return (
    <RootLayoutShell>
      <Invitations />
    </RootLayoutShell>
  );
}
