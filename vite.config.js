import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  // Photos are static public assets: Vite serves them directly, so watching them
  // only creates noisy Windows EBUSY errors for externally locked image files.
  // After replacing an image, refresh the browser manually.
  server: {
    watch: {
      ignored: ['**/public/images/**', '**/dist/**'],
    },
  },
});
