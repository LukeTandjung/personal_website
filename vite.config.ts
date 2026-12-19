import tailwindcss from "@tailwindcss/vite";
import { plugin as htmlServer } from "effect/ui/html/HtmlServerVite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    htmlServer({
      entry: "/app/entry.server.ts",
      serverOutDir: "build/server",
    }),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  build: {
    outDir: "build/client",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
  },
});
