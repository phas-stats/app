import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: process.env.NODE_ENV === 'production' 
          ? 'http://backend:8000/api/:path*' 
          : 'http://localhost:8000/api/:path*',
      },
    ];
  },
  env: {
    API_BASE_URI: process.env.NODE_ENV === 'production'
      ? 'http://backend:8000'
      : 'http://localhost:8000',
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  swcMinify: true,
  compress: true,
};

export default nextConfig;
