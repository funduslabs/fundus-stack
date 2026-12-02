import { type IncomingHttpHeaders, type Server, createServer, request } from "node:http";
import { fileURLToPath } from "node:url";

import { createRsbuild } from "@rsbuild/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { defineHostConfig, defineRemoteConfig } from "../src/index.ts";

const fixtures = fileURLToPath(new URL("fixtures/", import.meta.url));

interface Received {
  method: string | undefined;
  url: string | undefined;
  headers: IncomingHttpHeaders;
}

let closers: (() => Promise<void>)[] = [];
let remotePort: number;
let hostPort: number;
let upstreamPort: number;
const received: Received[] = [];

/** Sends the path as written; fetch would normalize `..` and `%2e%2e` first. */
function sendRaw(method: string, path: string): Promise<number | undefined> {
  return new Promise((resolve, reject) => {
    request({ host: "127.0.0.1", port: hostPort, method, path }, (response) => {
      response.resume();
      response.on("end", () => resolve(response.statusCode));
    })
      .on("error", reject)
      .end();
  });
}

beforeAll(async () => {
  // Stands in for a remote's dev server and records what the host forwards.
  const upstream: Server = createServer((request, response) => {
    received.push({ method: request.method, url: request.url, headers: request.headers });
    response.writeHead(200, { "content-type": "application/json", "set-cookie": "remote=1" }).end("{}");
  });
  await new Promise<void>((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  const address = upstream.address();
  if (address === null || typeof address === "string") throw new Error("No port.");
  upstreamPort = address.port;
  closers.push(() => new Promise((resolve) => upstream.close(() => resolve())));

  const remoteRoot = `${fixtures}remote`;
  const remote = await createRsbuild({
    cwd: remoteRoot,
    rsbuildConfig: defineRemoteConfig(
      { slug: "sample", version: "1.0.0", routes: "./src/routes.tsx", port: 0 },
      { root: remoteRoot, mode: "development", server: { host: "127.0.0.1" } },
    ),
  });
  const remoteServer = await remote.startDevServer();
  remotePort = remoteServer.port;
  closers.push(() => remoteServer.server.close());

  const hostRoot = `${fixtures}host`;
  const host = await createRsbuild({
    cwd: hostRoot,
    rsbuildConfig: defineHostConfig(
      {
        port: 0,
        devRemotes: { sample: `http://127.0.0.1:${upstreamPort}` },
        optionalSingletons: [
          "@tanstack/react-router",
          "@tanstack/react-query",
          "@funduslabs/ui",
          "@funduslabs/module-sdk",
        ],
      },
      { root: hostRoot, mode: "development", server: { host: "127.0.0.1" } },
    ),
  });
  const hostServer = await host.startDevServer();
  hostPort = hostServer.port;
  closers.push(() => hostServer.server.close());
}, 120_000);

afterAll(async () => {
  for (const close of closers.toReversed()) await close();
  closers = [];
});

describe("the remote's dev server", () => {
  it("serves mf-manifest.json below the public path, without CORS headers", async () => {
    const response = await fetch(`http://127.0.0.1:${remotePort}/_modules/sample/1.0.0/mf-manifest.json`, {
      headers: { origin: "https://evil.example" },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
    expect(await response.json()).toMatchObject({ metaData: { publicPath: "/_modules/sample/1.0.0/" } });
  });
});

describe("the host's dev server", () => {
  it("forwards module assets without credentials and drops cookies the remote sets", async () => {
    received.length = 0;
    const response = await fetch(`http://127.0.0.1:${hostPort}/_modules/sample/1.0.0/mf-manifest.json`, {
      headers: { cookie: "session=secret", authorization: "Bearer secret" },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(received).toHaveLength(1);
    expect(received[0]?.url).toBe("/_modules/sample/1.0.0/mf-manifest.json");
    expect(received[0]?.headers).not.toHaveProperty("cookie");
    expect(received[0]?.headers).not.toHaveProperty("authorization");
  });

  it.each([
    ["POST", "/_modules/sample/1.0.0/mf-manifest.json", 405],
    ["GET", "/_modules/sample/1.0.0/%2e%2e/secret.json", 400],
    ["GET", "/_modules/sample/1.0.0//mf-manifest.json", 400],
    ["GET", "/_modules/sample/1.0.0/../../other/1.0.0/mf-manifest.json", 400],
    ["GET", String.raw`/_modules/sample/1.0.0/..\secret.json`, 400],
  ])("refuses %s %s with %i without forwarding it", async (method, path, status) => {
    received.length = 0;
    expect(await sendRaw(method, path)).toBe(status);
    expect(received).toEqual([]);
  });

  it("leaves other routes to the host", async () => {
    await sendRaw("POST", "/_modules/sample/1.0.0/mf-manifest.json");
    const response = await fetch(`http://127.0.0.1:${hostPort}/`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
  });
});
