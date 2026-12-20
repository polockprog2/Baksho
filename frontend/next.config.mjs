/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  output: 'standalone',
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['recharts', 'lucide-react', 'framer-motion'],
  },
  async rewrites() {
    const configuredBackend = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '');
    let backendUrl = process.env.BACKEND_URL || configuredBackend || 'http://localhost:3001';

    if (process.env.NODE_ENV === 'production' && !process.env.BACKEND_URL && !configuredBackend) {
      throw new Error(
        '[next.config] Production builds require BACKEND_URL (or NEXT_PUBLIC_API_URL). ' +
        'Set BACKEND_URL to the deployed backend origin, e.g. https://baksho-backend.onrender.com. ' +
        'Refusing to bake http://localhost:3001 into the deployment.'
      );
    }

    // Sanitize backendUrl to ensure it starts with http:// or https:// (defaulting to https:// if missing)
    if (backendUrl && !backendUrl.startsWith('http://') && !backendUrl.startsWith('https://') && !backendUrl.startsWith('/')) {
      backendUrl = `https://${backendUrl}`;
    }

    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
