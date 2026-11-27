import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import pkg from './package.json' with { type: 'json' };

// Vendor groups kept in their own chunks so app deploys don't bust the (rarely changing) vendor cache.
const vendorGroups = [
  { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/ },
  { name: 'firebase', test: /node_modules[\\/](firebase|@firebase)[\\/]/ },
  { name: 'recharts', test: /node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/ },
];

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode === 'analyze' &&
      visualizer({ filename: 'dist/stats.html', gzipSize: true, brotliSize: true, open: !process.env.CI }),
  ].filter(Boolean),
  define: {
    // Used as the React Query persister "buster": a new release invalidates the persisted cache.
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  build: {
    rolldownOptions: {
      output: {
        // Vite 8 (Rolldown) replacement for Rollup's manualChunks.
        // includeDependenciesRecursively: false stops shared deps (Recharts uses Redux Toolkit too)
        // from being dragged into the recharts chunk, which would make it load on the first page.
        codeSplitting: { groups: vendorGroups, includeDependenciesRecursively: false },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: false,
    restoreMocks: true,
  },
}));
