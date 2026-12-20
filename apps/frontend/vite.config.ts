import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// xfwd: la API recibe la IP real del navegador (X-Forwarded-For) para limitar los intentos de ingreso por origen.
const proxy = { '/api': { target: process.env.API_PROXY ?? 'http://localhost:3000', xfwd: true } };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Usa el código fuente de @nexo/shared directamente (sin compilarlo a CommonJS).
  resolve: { alias: { '@nexo/shared': fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url)) } },
  server: { host: true, port: 5173, proxy },
  // En producción (Railway) se sirve con `vite preview`: usa el puerto que da la plataforma (PORT) y acepta
  // su dominio público; la API se alcanza por la red privada con API_PROXY.
  preview: { host: true, port: Number(process.env.PORT ?? 5173), strictPort: true, allowedHosts: true, proxy },
});
