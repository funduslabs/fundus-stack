import { defineHostConfig } from "@fundusstack/build";
import { defineConfig } from "@rsbuild/core";

/**
 * The host `fundus_platform`: the preset provides the shared
 * singletons and registers no remotes; the host registers the modules of
 * the tenant at runtime. `pnpm dev` serves it on port 3100 and proxies
 * `/api/` to a running platform (`FUNDUS_PLATFORM_URL`, default
 * `http://localhost:3000`, the compose setup in `deploy/compose/`) and
 * `/_modules/` to the platform, which serves the files of every module as
 * in production. A module on the developer's machine is a local module of
 * their profile, loaded directly from its development server.
 */
const platformUrl = process.env["FUNDUS_PLATFORM_URL"] ?? "http://localhost:3000";

/** The fonts the build ships. Their licence, OFL-1.1, asks for its text next to every copy. */
const fontLicences = [
  "@fontsource-variable/geist",
  "@fontsource-variable/inter",
  "@fontsource/dm-mono",
  "@fontsource/space-mono",
].map((font) => ({
  from: `${import.meta.dirname}/node_modules/${font}/LICENSE`,
  to: `licenses/${font}/LICENSE.txt`,
}));

const host = defineHostConfig(
  { port: 3100 },
  {
    root: import.meta.dirname,
    // The nonce of the page first: it must be set before any module adds a style element.
    source: { entry: { index: ["./src/cspNonce.ts", "./src/index.tsx"] } },
    html: { title: "Fundus", template: "./index.html" },
    output: { distPath: { root: "dist" }, cleanDistPath: true, copy: fontLicences },
    server: {
      proxy: {
        "/api": { target: platformUrl, on: { proxyReq: nameTargetOrigin } },
        // With the session cookie: the platform serves module files only to a user of the tenant.
        "/_modules": { target: platformUrl },
      },
    },
  },
);
if (!host.isOk) throw new Error(host.error.detail);

export default defineConfig(host.value);

/**
 * The proxy sends the platform's host instead of the dev server's, and the
 * platform refuses a write with a session cookie whose `Origin` is not its
 * host. So a write of a page of the dev server itself names the platform's
 * origin; every other `Origin` stays and is refused.
 */
function nameTargetOrigin(
  proxied: { setHeader: (name: string, value: string) => unknown },
  request: { headers: { host?: string | undefined; origin?: string | undefined } },
): void {
  if (request.headers.origin !== `http://${request.headers.host}`) return;
  proxied.setHeader("origin", new URL(platformUrl).origin);
}
