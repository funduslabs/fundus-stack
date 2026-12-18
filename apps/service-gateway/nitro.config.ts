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
  virtual: {
    // Only the options of Nitro's server: srvx prints no start and stop
    // lines, which are no JSON (policy § 10.2 (2)); the plugin logs both.
    "#nitro/virtual/server-entry": `export const serverEntryOptions = { silent: true };
export const serverEntryExports = {};
export const builtinWorkerExports = {};`,
    // Nitro's handlers of unhandled rejections and uncaught exceptions print the
    // whole error; `logProcessErrors` of the plugin logs them instead.
    "#nitro/runtime/error/hooks": "export function trapUnhandledErrors() {}",
  },
  noPublicDir: true,
  sourcemap: true,
  plugins: ["./src/plugins/application.ts"],
  errorHandler: "./src/errorHandler.ts",
});
