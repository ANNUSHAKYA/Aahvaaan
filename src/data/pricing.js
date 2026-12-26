import siteConfig from '../../lib/siteConfig';

export const packages = [
  {
    ...siteConfig.pricing.starter,
    badge: 'Essential',
  },
  {
    ...siteConfig.pricing.signature,
    badge: siteConfig.pricing.signature.badge || 'Best value',
  },
  {
    ...siteConfig.pricing.luxury,
    badge: 'Bespoke Experience',
  },
];

export default packages;
