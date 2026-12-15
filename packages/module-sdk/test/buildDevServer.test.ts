// @vitest-environment node
import { rm } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createModuleRsbuild, sampleModule, scratchOf } from "./buildHelpers.ts";

const SCRATCH = scratchOf("buildDevServer");
const HOST_ORIGIN = "https://acme.fundus.example";

let closers: (() => Promise<void>)[] = [];
let devOrigin: string;
let previewOrigin: string;

/** Requests `path` from `origin` as the page of `pageOrigin` does. */
function fetchFrom(origin: string, path: string, pageOrigin: string, method = "GET"): Promise<Response> {
  return fetch(`${origin}${path}`, {
    method,
    headers: { origin: pageOrigin, "access-control-request-method": "GET" },
  });
}

beforeAll(async () => {
  const root = await sampleModule(SCRATCH, "dev");
  const args = { port: 0, hostOrigins: [HOST_ORIGIN], devHost: false as const };
  const config = { server: { host: "127.0.0.1" } };
  const dev = await createModuleRsbuild(root, { ...config, mode: "development" }, args);
  const devServer = await dev.startDevServer();
  closers.push(() => devServer.server.close());
  devOrigin = `http://127.0.0.1:${devServer.port}`;

  const build = await createModuleRsbuild(root, config, args);
  await build.build();
  const preview = await build.preview();
  closers.push(() => preview.server.close());
  previewOrigin = `http://127.0.0.1:${preview.port}`;
}, 60_000);

afterAll(async () => {
  for (const close of closers.toReversed()) await close();
  closers = [];
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("the development server of a module", () => {
  it("serves the entry at its root, with addresses relative to it", async () => {
    const response = await fetchFrom(devOrigin, "/mf-manifest.json", HOST_ORIGIN);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      name: "fundus_x_invoices",
      metaData: { publicPath: "auto" },
    });
  });

  it("lets a host origin read its files", async () => {
    const response = await fetchFrom(devOrigin, "/mf-manifest.json", HOST_ORIGIN);
    expect(response.headers.get("access-control-allow-origin")).toBe(HOST_ORIGIN);
    const preflight = await fetchFrom(devOrigin, "/mf-manifest.json", HOST_ORIGIN, "OPTIONS");
    expect(preflight.headers.get("access-control-allow-methods")).toBe("GET,HEAD");
  });

  it("gives no other origin CORS headers", async () => {
    const response = await fetchFrom(devOrigin, "/mf-manifest.json", "https://evil.example");
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("the preview server of a module's build", () => {
  it("gives no origin CORS headers", async () => {
    const response = await fetchFrom(previewOrigin, "/mf-manifest.json", HOST_ORIGIN);
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });
});
