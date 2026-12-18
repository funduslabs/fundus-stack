import { defineConfig } from "nitro";

export default defineConfig({
  // File routing: `src/routes/` (health and version) and `src/middleware/`
  // (trace context, the access log, error hand-over and the forwarding).
  serverDir: "./src",
  // `serverDir` makes Nitro scan more than routes; only `routes/` and
  // `middleware/` are Nitro's here.
  ignore: [
    "accessLog/**",
    "config/**",
    "exchange/**",
    "forwarding/**",
    "transport/**",
    "modules/**",
    "plugins/**",
    "tasks/**",
    "api/**",
  ],
  serverEntry: false,
  noPublicDir: true,
  sourcemap: true,
  plugins: ["./src/plugins/application.ts"],
  errorHandler: "./src/errorHandler.ts",
});
