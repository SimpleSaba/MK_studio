import type { NextConfig } from 'next'

const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_URL || process.env.STRAPI_URL
const strapiHost = strapiUrl ? new URL(strapiUrl) : null

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        // Other sites may not show ours inside a frame and pretend it is theirs
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    },
  ],
  images: {
    qualities: [65, 75],
    // Closer steps than the default (1200, then 1920), so half-width photos on sharp screens are not far too large
    deviceSizes: [640, 828, 1080, 1280, 1536, 1920, 2560, 3840],
    // Uploads get a new address when they change, so browsers may keep the photos for a month
    minimumCacheTTL: 2678400,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      ...(strapiHost
        ? [{ protocol: strapiHost.protocol.replace(':', '') as 'http' | 'https', hostname: strapiHost.hostname, port: strapiHost.port }]
        : []),
    ],
    // Local Strapi (localhost:1337) uploads are only allowed while developing.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
}

export default nextConfig
