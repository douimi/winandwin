import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Only our own pages may embed the site: prevents clickjacking of the dashboard
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
]

const nextConfig: NextConfig = {
  transpilePackages: ['@winandwin/ui', '@winandwin/shared'],
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  headers: async () => [
    {
      source: '/(.*)',
      headers: [{ key: 'X-DNS-Prefetch-Control', value: 'on' }, ...securityHeaders],
    },
    {
      // Images of /public. Their names carry no hash, so not `immutable`: a
      // changed logo shows up within a week (at once under a new file name).
      source: '/:file(logo.*\\.(?:png|jpeg|svg|webp))',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' },
      ],
    },
  ],
}

export default nextConfig
