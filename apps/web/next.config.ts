import type { NextConfig } from 'next'

const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_URL || process.env.STRAPI_URL
const strapiHost = strapiUrl ? new URL(strapiUrl) : null

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 85],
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
