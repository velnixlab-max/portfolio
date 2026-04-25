/** @type {import('next').NextConfig} */
const replitDomain = process.env.REPLIT_DEV_DOMAIN

const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: [
    'localhost',
    '127.0.0.1',
    ...(replitDomain ? [replitDomain] : []),
    '*.replit.dev',
    '*.repl.co',
  ],
}

export default nextConfig
