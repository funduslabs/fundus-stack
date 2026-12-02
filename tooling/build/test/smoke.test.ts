import { createReadStream } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, rm, stat, writeFile } from "node:fs/promises";
import { type Server, createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

import { type RsbuildConfig, createRsbuild } from "@rsbuild/core";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { defineHostConfig, defineRemoteConfig } from "../src/index.ts";

const fixtures = fileURLToPath(new URL("fixtures/", import.meta.url));
const REMOTE_PREFIX = "/_modules/sample/1.0.0/";
const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
};

let output: string;
let server: Server;
let origin: string;
/** The build the server delivers below REMOTE_PREFIX. */
let servedRemote = "remote";

async function build(name: string, root: string, config: (rsbuildConfig: RsbuildConfig) => RsbuildConfig) {
  const rsbuild = await createRsbuild({
    cwd: root,
    rsbuildConfig: config({
      root,
      mode: "production",
      output: { distPath: { root: join(output, name) }, cleanDistPath: true },
    }),
  });
  await rsbuild.build();
}

/**
 * A copy of the sample remote that resolves `react` to a package claiming
 * 99.0.0, so its shared `requiredVersion` is `^99.0.0`. It lives below this
 * package's `node_modules` so the build still resolves everything else.
 */
async function createRemoteWithNewerReact(): Promise<string> {
  const root = fileURLToPath(new URL("../node_modules/.cache/fundus-build-newer-react/", import.meta.url));
  await rm(root, { recursive: true, force: true });
  await cp(join(fixtures, "remote", "src"), join(root, "src"), { recursive: true });
  const react = join(root, "node_modules", "react");
  await mkdir(react, { recursive: true });
  const realReact = dirname(createRequire(import.meta.url).resolve("react/package.json"));
  await writeFile(
    join(react, "package.json"),
    JSON.stringify({ name: "react", version: "99.0.0", main: "index.js" }),
  );
  for (const file of ["index.js", "jsx-runtime.js", "jsx-dev-runtime.js"]) {
    await writeFile(
      join(react, file),
      `module.exports = require(${JSON.stringify(join(realReact, file))});\n`,
    );
  }
  return root;
}

const sampleRemote = { slug: "sample", version: "1.0.0", routes: "./src/routes.tsx" };
/** The sample host installs every singleton but the design system. */
const SAMPLE_HOST_LACKS = ["@funduslabs/ui"] as const;

beforeAll(async () => {
  output = await mkdtemp(join(tmpdir(), "fundus-build-"));
  await build("remote", join(fixtures, "remote"), (config) => defineRemoteConfig(sampleRemote, config));
  await build("remote-newer-react", await createRemoteWithNewerReact(), (config) =>
    defineRemoteConfig(sampleRemote, config),
  );
  await build("host", join(fixtures, "host"), (config) =>
    defineHostConfig({ optionalSingletons: SAMPLE_HOST_LACKS }, config),
  );

  // The platform serves the host and, below /_modules/<slug>/<version>/, the remote's build.
  server = createServer(async (request, response) => {
    const path = new URL(request.url ?? "/", "http://localhost").pathname;
    const file = path.startsWith(REMOTE_PREFIX)
      ? join(output, servedRemote, normalize(path.slice(REMOTE_PREFIX.length)))
      : join(output, "host", path === "/" ? "index.html" : normalize(path));
    const found = await stat(file).catch(() => undefined);
    if (!found?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": CONTENT_TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("No port.");
  origin = `http://127.0.0.1:${address.port}`;
}, 120_000);

afterAll(async () => {
  await new Promise((resolve) => server?.close(resolve));
  await rm(output, { recursive: true, force: true });
});

describe("a sample remote in a sample host", () => {
  it("emits the remote as mf-manifest.json and chunks only, without a page", async () => {
    const files = await readdir(join(output, "remote"), { recursive: true });
    expect(files).toContain("mf-manifest.json");
    expect(files.filter((file) => file.endsWith(".html"))).toEqual([]);
  });

  it("loads ./routes through the remote's mf-manifest.json and renders it with the host's singletons", async () => {
    servedRemote = "remote";
    await withHost(async (dom, errors) => {
      const page = await waitFor(
        () => dom.window.document.querySelector("[data-testid=remote-page]"),
        () => JSON.stringify({ smoke: dom.window.fundusSmoke, errors }),
      );
      // usePlatform() and the lazily loaded German resources of the remote, through the host's module-sdk.
      expect(page.textContent).toBe("Hallo Ada von fundus_sample");
      expect(dom.window.fundusSmoke).toEqual({ mounted: true });
      expect(errors).toEqual([]);
    });
  }, 30_000);

  it("refuses a remote built against a newer singleton than the host provides", async () => {
    servedRemote = "remote-newer-react";
    await withHost(async (dom) => {
      const smoke = await waitFor(
        () => dom.window.fundusSmoke,
        () => "the host did not report",
      );
      expect(smoke).toMatchObject({
        error: expect.stringMatching(
          /Version 19\.\d+\.\d+ .* shared singleton module react(?:\/jsx-runtime)? does not satisfy .* \^99\.0\.0/,
        ),
      });
      expect(dom.window.document.querySelector("[data-testid=remote-page]")).toBeNull();
    });
  }, 30_000);
});

async function withHost(check: (dom: JSDOM, errors: string[]) => Promise<void>): Promise<void> {
  const errors: string[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => errors.push(error.message));
  virtualConsole.on("error", (...args: unknown[]) => errors.push(args.map(String).join(" ")));
  const dom = await JSDOM.fromURL(`${origin}/`, {
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    virtualConsole,
    // jsdom has no fetch; the Module Federation runtime fetches mf-manifest.json with it,
    // and TanStack Router checks for Response objects and restores the scroll position.
    beforeParse(window) {
      window.fetch = (input, init) => fetch(new URL(String(input), window.location.href), init);
      Object.assign(window, { Response, Request, Headers, scrollTo: () => {} });
    },
  });
  try {
    await check(dom, errors);
  } finally {
    dom.window.close();
  }
}

async function waitFor<T>(
  find: () => T | null | undefined,
  describeState: () => string,
  timeoutMs = 20_000,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const found = find();
    if (found) return found;
    if (Date.now() > deadline) throw new Error(`Timed out: ${describeState()}`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
