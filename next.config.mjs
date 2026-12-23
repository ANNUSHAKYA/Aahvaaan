/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['jsx', 'js', 'tsx', 'ts'],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'aahvaaan.vercel.app' }],
        destination: 'https://www.aahvaaan.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'aahvaaan.com' }],
        destination: 'https://www.aahvaaan.com/:path*',
        permanent: true,
      },
      {
        source: '/invitations',
        destination: '/templates',
        permanent: true,
      },
      {
        source: '/invitations/:id',
        destination: '/templates/:id',
        permanent: true,
      },
      {
        source: '/templates/shahi-rajwada',
        destination: '/templates/rajwada-sandhya',
        permanent: true,
      },
      {
        source: '/demo/shahi-rajwada',
        destination: '/demo/rajwada-sandhya',
        permanent: true,
      },
      {
        source: '/buy/shahi-rajwada',
        destination: '/buy/rajwada-sandhya',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
