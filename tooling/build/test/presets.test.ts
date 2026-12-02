import { describe, expect, it } from "vitest";

import { defineHostConfig, defineRemoteConfig } from "../src/index.ts";

describe("defineRemoteConfig", () => {
  it("serves the dev server below the public path, on one port, without CORS", () => {
    const config = defineRemoteConfig(
      { slug: "mcp-gateway", version: "1.4.0", port: 3101 },
      { server: { port: 9999, cors: true } },
    );
    expect(config.server).toEqual({
      base: "/_modules/mcp-gateway/1.4.0",
      port: 3101,
      strictPort: true,
      cors: false,
    });
  });

  it("keeps ./routes for the routes option", () => {
    expect(() =>
      defineRemoteConfig({ slug: "sample", version: "1.0.0", exposes: { "./routes": "./src/other.ts" } }),
    ).toThrow(/routes/);
  });

  it("rejects a prerelease version", () => {
    expect(() => defineRemoteConfig({ slug: "sample", version: "1.0.0-rc.1" })).toThrow(/version/);
  });
});

describe("defineHostConfig", () => {
  it("proxies /_modules/<slug>/ to the dev servers of remotes", () => {
    const config = defineHostConfig({ devRemotes: { "mcp-gateway": "http://localhost:3101/ignored" } });
    expect(config.server).toMatchObject({
      port: 3000,
      cors: false,
      proxy: { "/_modules/mcp-gateway/": { target: "http://localhost:3101", changeOrigin: true } },
    });
  });

  it("rejects a dev remote that is not a product slug", () => {
    expect(() => defineHostConfig({ devRemotes: { "../admin": "http://localhost:3101" } })).toThrow(/slug/);
  });
});
