import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

// Relative paths, so the build works from any folder or host.
export default defineConfig({
  base: './',
  plugins: [react(), {name: 'plain-tags', enforce: 'post', transformIndexHtml: (html) => html.replaceAll(' crossorigin', '')}],
  build: {rollupOptions: {input: ['index.html', 'privacy.html']}, assetsInlineLimit: 0, chunkSizeWarningLimit: 1200},
});
