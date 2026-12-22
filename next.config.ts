import type { NextConfig } from 'next'
import {
  getStoryblokAppOrigin,
  parseStoryblokRegion,
} from './src/lib/storyblokRegion'

const region = parseStoryblokRegion(process.env.STORYBLOK_REGION)

// The Storyblok app that embeds this site in the Visual Editor iframe.
// Override with STORYBLOK_APP_URL if your space is served from a different app origin.
const storyblokAppOrigin = process.env.STORYBLOK_APP_URL
  ? new URL(process.env.STORYBLOK_APP_URL).origin
  : getStoryblokAppOrigin(region)

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.storyblok.com',
        port: '',
        pathname: '/f/**',
      },
      {
        protocol: 'https',
        hostname: '**.storyblokchina.cn',
        port: '',
        pathname: '/f/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: `frame-ancestors 'self' ${storyblokAppOrigin}`,
          },
        ],
      },
    ]
  },
  // IMPORTANT: these values are bundled into the client, because the SDK needs the
  // access token in the browser. The Vercel Marketplace integration therefore sets
  // STORYBLOK_DELIVERY_API_TOKEN to a *public* token in production and a *preview*
  // token in preview and development. STORYBLOK_PREVIEW_TOKEN is server-only and must
  // never be added here; see src/lib/previewToken.ts.
  env: {
    STORYBLOK_DELIVERY_API_TOKEN: process.env.STORYBLOK_DELIVERY_API_TOKEN,
    STORYBLOK_API_BASE_URL: process.env.STORYBLOK_API_BASE_URL,
    STORYBLOK_REGION: region,
  },
}

export default nextConfig
