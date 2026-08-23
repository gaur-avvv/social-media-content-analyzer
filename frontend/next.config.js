/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for minimal Docker image
  output: 'standalone',

  // Proxy /api/* → backend only during local development when backendUrl is provided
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
