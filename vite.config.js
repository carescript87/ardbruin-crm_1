import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Tijdens 'netlify dev' proxyt Netlify /api en /.netlify/functions zelf.
  },
});
