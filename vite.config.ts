import { localMetrics } from "./server/dev";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwindcss(), localMetrics()],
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
        "**/*.sqlite*",
      ],
    },
  },
  test: { environment: "jsdom", setupFiles: ["./src/test/setup.ts"] },
});
