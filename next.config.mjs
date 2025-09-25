/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  reactStrictMode: false,
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts', '@radix-ui/*'],
    webpackMemoryOptimizations: true,
  },
  modularizeImports: {
    'lucide-react': {
      transform: 'lucide-react/dist/esm/icons/{{kebabCase member}}',
    },
  },
  poweredByHeader: false,
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = {
        type: 'filesystem',
      }
      config.watchOptions = {
        poll: false,
        ignored: /node_modules/,
      }
      // Fix for OneDrive symlink issues
      config.resolve.symlinks = false
    }
    return config
  },
}

export default nextConfig