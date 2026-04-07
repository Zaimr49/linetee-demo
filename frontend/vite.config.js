import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_URL || "http://localhost:5001";

  return {
    plugins: [react()],
    server: {
      proxy: {
        // Same-origin /uploads in dev → previews (iframe/img) work; avoids X-Frame-Options / CORP issues.
        "/uploads": {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
