import { localMetrics } from "./server/dev";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwindcss(), localMetrics()],
  optimizeDeps: { include: ["fflate", "jspdf"] },
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.local/**",
        "**/.wrangler/**",
        "**/.dev.vars",
        "**/.dev.vars.*",
        "**/admin-token",
        "**/admin-token.*",
        "**/*.db*",
        "**/*.sqlite*",
      ],
    },
  },
  build: {
    sourcemap: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(?:react|react-dom|scheduler)\//.test(id))
            return "react-vendor";
          if (
            /node_modules\/(?:zod|react-hook-form|@hookform\/resolvers)\//.test(
              id,
            )
          )
            return "forms-vendor";
        },
      },
    },
  },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] },
});
