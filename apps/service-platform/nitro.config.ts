import { fileURLToPath } from "node:url";
import { defineConfig } from "nitro";

/** The module that makes the options of Nitro's server. */
const serverOptionsModule = fileURLToPath(new URL("./src/config/serverOptionsOf.ts", import.meta.url));

export default defineConfig({
  // File routing: `src/routes/` (one file per operation) and `src/middleware/`
  // (trace context, error hand-over and the proxy to the products). The access
  // log is written by `service-gateway` alone (policy § 10.4 (1)).
  serverDir: "./src",
  // `serverDir` makes Nitro scan more than routes: `src/routes/`,
  // `src/middleware/` and `src/plugins/` are Nitro's here; `src/modules/`
  // would load as Nitro build modules and `src/tasks/` as tasks.
  ignore: ["modules/**", "tasks/**", "api/**"],
  // No custom server entry: Nitro's own serves the routes. A server entry
  // would also be a catch-all route, which turns every 405 into a 404.
  serverEntry: false,
  // Only the options of Nitro's server, which it reads from the module of
  // its server entry: HTTPS with a client certificate of the internal
  // authority with `platform.http.tls` (`src/config/serverOptionsOf.ts`),
  // and `silent`: srvx prints no start and stop lines, which are no JSON
  // (policy § 10.2 (2)); the plugin logs both.
  virtual: {
    // Nitro's handlers of unhandled rejections and uncaught exceptions print the
    // whole error; `logProcessErrors` of the plugin logs them instead.
    "#nitro/runtime/error/hooks": "export function trapUnhandledErrors() {}",
    "#nitro/virtual/server-entry": `import { serverOptionsOf } from ${JSON.stringify(serverOptionsModule)};
const options = serverOptionsOf();
if (!options.isOk) throw new Error(options.error.detail, { cause: options.error.cause });
export const serverEntryOptions = { ...options.value, silent: true };
export const serverEntryExports = {};
export const builtinWorkerExports = {};`,
  },
  noPublicDir: true,
  sourcemap: true,
  // Errors of file routes and middleware as JSON:API error documents.
  errorHandler: "./src/errorHandler.ts",
  experimental: { openAPI: true },
  openAPI: {
    production: "runtime",
    meta: {
      title: "Fundus platform API",
      version: "1.0.0",
      description:
        "The one API of service-platform, for every principal. JSON:API 1.1 except the event stream `GET /events` and the OAuth and OpenID Connect endpoints `/auth/oauth/*` and `/.well-known/*`, which follow their RFCs. Customers see their tenant as an organization (`/organization`); operators manage tenants (`/tenants`), and `tenantId` names it in tokens and events. On a tenant origin the organization is resolved from the host. Every operation is open to every principal type; SpiceDB decides access, and a missing or denied resource is a 404. Operators are the email addresses in `platform.operators` of `fundus.config.yaml`; they belong to no tenant, sign in with the same `/auth/*` API on the operator address (`principalType: operator`) and use the operations tagged `operator` there, with the operator session. Statuses every operation can answer are not repeated per operation: `400` `invalid_request` for query parameters, headers or a request body that do not match this document (one error object per problem, with `source.parameter`, `source.header` or `source.pointer`), `404` on a host that does not serve the operation (its `servers`) and on a host that is no address of the installation, `403` `tenant_suspended` at the address of a suspended tenant, `405` for another method of a known path, `406` when `Accept` rules out the response media type, `415` for a request body of another media type, and, for requests with `Idempotency-Key`, `409` `idempotency_key_in_use` while the first request runs and `422` `idempotency_key_reused` for a key used with another request. Headers every answer through `service-gateway` carries are not repeated per response either: `RateLimit` and `RateLimit-Policy` (draft-ietf-httpapi-ratelimit-headers) name the limits the gateway counted the request against, per tenant and per credential, or per client address for a request without a credential, and what is left of them; beyond one of them the answer is the documented `429` `rate_limited` with `Retry-After`.",
    },
    ui: { scalar: false, swagger: false },
  },
});
