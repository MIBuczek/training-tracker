/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { VitePWA } from 'vite-plugin-pwa';
import tailwindcss from '@tailwindcss/vite';
import istanbul from 'vite-plugin-istanbul';

export default defineConfig(() => ({
  root: import.meta.dirname,
  publicDir: 'public',
  cacheDir: '../../node_modules/.vite/apps/web',
  server: {
    port: 4200,
    host: 'localhost',
  },
  preview: {
    port: 4300,
    host: 'localhost',
  },
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    istanbul({
      include: ['src/**/*'],
      exclude: ['node_modules', 'dist', '**/*.spec.*', '**/*.test.*'],
      extension: ['.ts', '.tsx'],
      cypress: true,
    }),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Training Tracker',
        short_name: 'Training',
        description: 'Track your training sessions and schedule.',
        theme_color: '#172554',
        background_color: '#f8fafc',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/pwa-icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  build: {
    outDir: '../../dist/apps/web',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    clearMocks: true,
  },
}));
