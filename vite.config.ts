// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import devServer, { defaultOptions } from "@hono/vite-dev-server";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devServer({
      entry: "api/src/index.ts",
      injectClientScript: false,
      exclude: [/^\/(?!api).*/, ...defaultOptions.exclude],
    }),
  ],
  server: {
    port: 5173,
  },
});
