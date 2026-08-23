/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for minimal Docker image
  output: 'standalone',

  // Proxy /api/* → backend during development and when NEXT_PUBLIC_API_URL is set
  async rewrites() {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
