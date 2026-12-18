import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: '/charts', destination: '/songs', permanent: false },
      { source: '/charts/:id', destination: '/songs/:id/chart', permanent: false },
      { source: '/charts/:id/edit', destination: '/songs/:id/chart/edit', permanent: false },
      { source: '/charts/:id/advanced', destination: '/songs/:id/chart', permanent: false },
      { source: '/charts/:id/advanced/edit', destination: '/songs/:id/chart/edit', permanent: false },
      { source: '/songs/:id/advanced', destination: '/songs/:id/chart', permanent: false },
      { source: '/songs/:id/advanced/edit', destination: '/songs/:id/chart/edit', permanent: false },
      {
        source: '/songs/:id',
        has: [{ type: 'query', key: 'view', value: '(chart|advanced)' }],
        destination: '/songs/:id/chart',
        permanent: false,
      },
      {
        source: '/songs/mine/:id',
        has: [{ type: 'query', key: 'view', value: '(chart|advanced)' }],
        destination: '/songs/mine/:id/chart',
        permanent: false,
      },
      { source: '/songs/mine', destination: '/songs?view=mine', permanent: false },
    ];
  },
};

export default nextConfig;