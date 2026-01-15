/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pour le déploiement en standalone (production)
  output: 'standalone',

  reactStrictMode: true,
  swcMinify: true,

  // Configuration des images
  images: {
    domains: ['drive.google.com', 'lh3.googleusercontent.com'],
    formats: ['image/webp', 'image/avif'],
    unoptimized: process.env.NODE_ENV === 'development'
  },

  // Proxy vers le backend en développement
  async rewrites() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://virunga-backend-330868703848.europe-west1.run.app';
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiUrl}/api/v1/:path*`
      },
      {
        source: '/api/:path*',
        destination: `${apiUrl}/api/v1/:path*`
      }
    ]
  },

  // Headers de sécurité
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          }
        ]
      }
    ]
  },

  // Variables d'environnement publiques
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://virunga-backend-330868703848.europe-west1.run.app',
    NEXT_PUBLIC_ORA_API_URL: process.env.NEXT_PUBLIC_ORA_API_URL || 'https://ora-ai-assistant-330868703848.europe-west1.run.app',
  }
}

module.exports = nextConfig
