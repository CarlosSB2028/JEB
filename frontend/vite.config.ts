import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080,
    proxy: {
      '/startups': 'http://localhost:3000',
      '/events': 'http://localhost:3000',
      '/news': 'http://localhost:3000',
      '/partners': 'http://localhost:3000',
      '/investors': 'http://localhost:3000',
      '/auth': 'http://localhost:3000',
      '/users': 'http://localhost:3000',
    },
  }
});
