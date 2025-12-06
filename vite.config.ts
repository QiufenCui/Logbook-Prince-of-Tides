import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  // Cast process to any to avoid TypeScript error: Property 'cwd' does not exist on type 'Process'
  const env = loadEnv(mode, (process as any).cwd(), '');

  return {
    plugins: [react()],
    define: {
      // This maps the VITE_API_KEY (from Vercel env vars) to process.env.API_KEY 
      // so the Google GenAI SDK code works in the browser without modification.
      'process.env.API_KEY': JSON.stringify(env.VITE_API_KEY)
    },
    server: {
      port: 3000
    }
  };
});