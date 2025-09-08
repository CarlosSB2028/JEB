import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  const target = env.PROXY_TARGET || 'http://localhost:3000';

  const prox = (t: string) => ({ target: t, changeOrigin: true });

  return {
    plugins: [react()],
    server: {
      port: 8080,
      proxy: {
        '/startups':  prox(target),
        '/events':    prox(target),
        '/partners':  prox(target),
        '/investors': prox(target),
        '/auth':      prox(target),
        '/users':     prox(target),
      },
    },
  };
});
