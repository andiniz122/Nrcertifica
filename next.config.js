/** @type {import('next').NextConfig} */
const nextConfig = {
  // Permite compilar em outra pasta sem mexer na que esta no ar.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    domains: ['nrcertifica.com.br'],
  },
  experimental: {
    serverComponentsExternalPackages: ['mongoose', 'puppeteer'],
  },
}

module.exports = nextConfig
