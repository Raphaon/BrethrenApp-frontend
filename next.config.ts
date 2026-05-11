import type { NextConfig } from 'next';
import path from 'path';
import { withSentryConfig } from '@sentry/nextjs';

const nextConfig: NextConfig = {
  reactStrictMode: false,
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname),
  experimental: {
    optimizePackageImports: ['@mui/material', '@mui/icons-material', 'lucide-react'],
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'http', hostname: 'localhost', port: '5000', pathname: '/uploads/**' },
    ],
  },
};

// Sentry est optionnel : si SENTRY_DSN n'est pas défini, next.config.ts reste inchangé
const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

export default SENTRY_DSN
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      // Upload des source maps pour avoir des stack traces lisibles dans Sentry
      // (les source maps ne sont PAS incluses dans le bundle public)
      silent: true,
      widenClientFileUpload: true,
      sourcemaps: { disable: true },
      disableLogger: true,
      // Tunnel Sentry via notre propre domaine (évite les bloqueurs de pubs)
      tunnelRoute: '/monitoring',
    })
  : nextConfig;
