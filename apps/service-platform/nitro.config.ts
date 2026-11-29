import { defineConfig } from "nitro";

export default defineConfig({
  serverDir: false,
  noPublicDir: true,
  handlers: [{ route: "/**", handler: "./src/server.ts" }],
  plugins: ["./src/plugin.ts"],
});
