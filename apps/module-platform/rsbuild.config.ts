import { defineHostConfig } from "@funduslabs/build";
import { defineConfig } from "@rsbuild/core";

/**
 * The host `fundus_platform` (ADR G-0016 §5): the preset provides the shared
 * singletons and registers no remotes; the host registers the products a
 * user may use at runtime. `pnpm dev` serves it on port 3100 and proxies
 * `/api/` to a running platform (`FUNDUS_PLATFORM_URL`, default
 * `http://localhost:3000`, the compose setup in `deploy/compose/`)
 * and `/_modules/<slug>/` to the dev servers of `FUNDUS_DEV_REMOTES`
 * (`mcp-gateway=http://localhost:3001,…`).
 */
export default defineConfig(
  defineHostConfig(
    { port: 3100, devRemotes: devRemotesOf(process.env["FUNDUS_DEV_REMOTES"]) },
    {
      root: import.meta.dirname,
      source: { entry: { index: "./src/index.tsx" } },
      html: { title: "Fundus", template: "./src/index.html" },
      output: { distPath: { root: "dist" }, cleanDistPath: true },
      server: {
        proxy: { "/api": { target: process.env["FUNDUS_PLATFORM_URL"] ?? "http://localhost:3000" } },
      },
    },
  ),
);

/** `slug=url,slug=url` as the preset's `devRemotes`. */
function devRemotesOf(value: string | undefined): Record<string, string> {
  return Object.fromEntries(
    (value ?? "")
      .split(",")
      .filter((pair) => pair.includes("="))
      .map((pair) => pair.split("=", 2) as [string, string]),
  );
}
