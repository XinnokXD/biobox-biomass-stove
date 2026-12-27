import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        inside: resolve(__dirname, 'inside.html'),
        main: resolve(__dirname, 'index.html'),
        exploded: resolve(__dirname, 'exploded.html'),
        impact: resolve(__dirname, 'impact.html'),
        order: resolve(__dirname, 'order.html'),
      },
    },
  },
});
