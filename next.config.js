/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === 'production'

const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // Required for GitHub Pages project repos (not user/org pages)
  basePath: isProd ? '/automation-expert-book' : '',
  assetPrefix: isProd ? '/automation-expert-book/' : '',
}

module.exports = nextConfig
