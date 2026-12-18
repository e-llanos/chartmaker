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
      // Antiguas vistas de la biblioteca (?view=)
      { source: '/songs', has: [{ type: 'query', key: 'view', value: 'mine' }], destination: '/songs/mine', permanent: false },
      { source: '/songs', has: [{ type: 'query', key: 'view', value: 'saved' }], destination: '/songs/saved', permanent: false },
      { source: '/songs', has: [{ type: 'query', key: 'view', value: 'all' }], destination: '/songs/all', permanent: false },
      // Antiguo /songs/:id?view=chart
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
    ];
  },
};

export default nextConfig;