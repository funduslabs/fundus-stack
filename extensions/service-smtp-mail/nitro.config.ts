import { defineConfig } from "nitro";

export default defineConfig({
  // File routing: `src/routes/` (one file per operation), `src/middleware/`
  // (trace context, the OpenAPI components, error hand-over) and
  // `src/plugins/`. `serverDir` makes Nitro scan more than routes; the other
  // folders of `src/` are plain code.
  serverDir: "./src",
  ignore: [
    "clients/**",
    "config/**",
    "constants/**",
    "interfaces/**",
    "schemas/**",
    "services/**",
    "tasks/**",
    "api/**",
  ],
  // No custom server entry: Nitro's own serves the routes. A server entry
  // would also be a catch-all route, which turns every 405 into a 404.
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
  // Errors of file routes and middleware as JSON:API error documents.
  errorHandler: "./src/errorHandler.ts",
  experimental: { openAPI: true },
  openAPI: {
    production: "runtime",
    meta: {
      title: "Fundus SMTP mail service API",
      version: "1.0.0",
      description:
        "The SMTP mail service, an open-source extension of Fundus: it implements the contract of the mail service (`mailService.v1.json` of `@fundusstack/server-sdk/mail`) below `/api/smtp-mail/v1` and hands every mail of the platform to the mail server of its configuration over SMTP. `GET /status` and `POST /mails` are the operations of that contract, signed as Standard Webhooks; health and version are for probes. Called only inside the installation, at the service address. Statuses every operation can answer are not repeated per operation: `404` for an unknown path and `405` for another method of a known path.",
    },
    ui: { scalar: false, swagger: false },
  },
});
