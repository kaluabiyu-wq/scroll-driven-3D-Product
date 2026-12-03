import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // CHECKOUT_URL is intentionally public: it is a payment destination, never a secret.
  envPrefix: ['VITE_', 'CHECKOUT_URL'],
});
