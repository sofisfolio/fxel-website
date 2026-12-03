import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// VITE_BASE is '/' on Cloudflare Pages (root domain) and '/fxel-website/' on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE || '/',
});
