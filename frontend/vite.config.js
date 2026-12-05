import { defineConfig, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Allow the dev server to serve ../shared (validation shared with the backend).
    fs: {
      allow: [searchForWorkspaceRoot(process.cwd()), '../shared'],
    },
    // Forward /api calls to the Express backend during development,
    // so the frontend can use relative URLs like fetch('/api/health').
    // API_PROXY_TARGET (optional, dev only) points the proxy at another backend.
    proxy: {
      '/api': process.env.API_PROXY_TARGET || 'http://localhost:5000',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    include: ['tests/**/*.test.{js,jsx}'],
  },
});
