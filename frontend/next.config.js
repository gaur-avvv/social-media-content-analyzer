/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use standalone output only when building for Docker (not on Vercel)
  output: process.env.VERCEL ? undefined : 'standalone',

  // Proxy /api/* → backend only during local development
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      return [
        {
          source: '/api/:path*',
          destination: `${backendUrl}/api/:path*`,
        },
      ];
    }
    return [];
  },
};

module.exports = nextConfig;
