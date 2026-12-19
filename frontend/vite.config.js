import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Temporary dev harness config for feature/diagnostics.
// Reconcile with the team's shared frontend scaffold when merging into develop.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
