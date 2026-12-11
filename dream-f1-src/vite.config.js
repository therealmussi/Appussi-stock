import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Build statica committata in ../dream-f1/ e servita da GitHub Pages
// (https://therealmussi.github.io/Appussi-stock/dream-f1/),
// stessa convenzione della serie Dream.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    outDir: '../dream-f1',
    emptyOutDir: true,
  },
});
