import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Rewrites /api/notifications → external API with auth header injected.
      // Token stays on the dev server — never reaches the browser.
      "/api/notifications": {
        target:       "http://4.224.186.213/evaluation-service/notifications",
        changeOrigin: true,
        rewrite:      () => "",
        headers: {
          Authorization: `Bearer ${process.env.EVAL_API_TOKEN ?? ""}`,
        },
      },
    },
  },
});