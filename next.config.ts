import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  agentRules: false,
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/hakkimizda/manifesto', destination: '/hakkimizda', permanent: false },
      { source: '/hakkimizda/duzeltme-politikasi', destination: '/hakkimizda/yayin-ilkeleri', permanent: false },
      { source: '/yayin-ilkeleri', destination: '/hakkimizda/yayin-ilkeleri', permanent: true },
      { source: '/iletisim', destination: '/hakkimizda/iletisim', permanent: true },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
