import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  test: {
    // Unit tests only; the Playwright tests in e2e/ run with `npm run test:e2e`.
    include: ["src/**/*.test.js"],
  },
});
