import { createReadStream } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { type Server, createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

import { defineModuleConfig } from "@fundusstack/module-sdk/build";
import { type RsbuildConfig, createRsbuild } from "@rsbuild/core";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { defineHostConfig } from "@fundusstack/build";
import { valueOf } from "./support/valueOf.ts";

const fixtures = fileURLToPath(new URL("fixtures/", import.meta.url));
/** Where the module proxy of the sample platform serves the build `<name>`. */
const PROXY_PREFIX = "/_modules/";
const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
};

let output: string;
let closers: (() => Promise<void>)[] = [];
/** The host page, which also serves the module proxy. */
let hostOrigin: string;
/** A server on another origin that serves the build of the sample module at its root, as `pnpm dev` of a module does. */
let localOrigin: string;
/** The version of the installed module SDK, which the platform has, as the two are released together. */
let platformVersion: string;

async function build(name: string, root: string, config: (rsbuildConfig: RsbuildConfig) => RsbuildConfig) {
  const rsbuild = await createRsbuild({
    cwd: root,
    rsbuildConfig: config({
      root,
      mode: "production",
      logLevel: "warn",
      output: { distPath: { root: join(output, name) }, cleanDistPath: true },
    }),
  });
  await rsbuild.build();
}

/**
 * A copy of the sample module that resolves `react` to a package claiming
 * 99.0.0, so its shared `requiredVersion` is `^99.0.0`. It lives below this
 * package's `node_modules` so the build still resolves everything else.
 */
async function createModuleWithNewerReact(): Promise<string> {
  const root = fileURLToPath(new URL("../node_modules/.cache/fundus-build-newer-react/", import.meta.url));
  await rm(root, { recursive: true, force: true });
  await cp(join(fixtures, "module"), root, { recursive: true });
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

/** Serves the files below `directory` that `resolve` maps a path to, on `host` and a free port. */
async function serve(host: string, resolve: (path: string) => string | undefined): Promise<string> {
  const server: Server = createServer(async (request, response) => {
    const file = resolve(new URL(request.url ?? "/", "http://localhost").pathname);
    const found = file === undefined ? undefined : await stat(file).catch(() => undefined);
    if (file === undefined || !found?.isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { "content-type": CONTENT_TYPES[extname(file)] ?? "application/octet-stream" });
    createReadStream(file).pipe(response);
  });
  // localhost listens on every address: Node may bind it to ::1 and fetch reach it on 127.0.0.1.
  await new Promise<void>((done) => server.listen(0, host === "localhost" ? undefined : host, done));
  closers.push(() => new Promise((done) => server.close(() => done())));
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("No port.");
  return `http://${host}:${address.port}`;
}

const sampleModule = { slug: "sample", module: "./src/module.ts" };

beforeAll(async () => {
  output = await mkdtemp(join(tmpdir(), "fundus-build-"));
  const moduleSdk = fileURLToPath(
    new URL("../node_modules/@fundusstack/module-sdk/package.json", import.meta.url),
  );
  platformVersion = JSON.parse(await readFile(moduleSdk, "utf8")).version;
  await build("module", join(fixtures, "module"), (config) => defineModuleConfig(sampleModule, config));
  await build("module-newer-react", await createModuleWithNewerReact(), (config) =>
    defineModuleConfig(sampleModule, config),
  );
  await build("host", join(fixtures, "host"), (config) => valueOf(defineHostConfig({}, config)));

  // The platform serves the host and, below /_modules/<name>/, the build <name> like the module proxy.
  hostOrigin = await serve("127.0.0.1", (path) =>
    path.startsWith(PROXY_PREFIX)
      ? join(output, normalize(path.slice(PROXY_PREFIX.length)))
      : join(output, "host", path === "/" ? "index.html" : normalize(path)),
  );
  localOrigin = await serve("localhost", (path) => join(output, "module", normalize(path)));
}, 120_000);

afterAll(async () => {
  for (const close of closers.toReversed()) await close();
  closers = [];
  await rm(output, { recursive: true, force: true });
});

describe("a sample module in a sample host", () => {
  it("emits mf-manifest.json and files with a content hash only, without a page", async () => {
    const files = await readdir(join(output, "module"), { recursive: true, withFileTypes: true });
    const names = files.filter((file) => file.isFile()).map((file) => file.name);
    expect(names).toContain("mf-manifest.json");
    expect(names.filter((name) => name !== "mf-manifest.json" && !/\.[0-9a-f]{10}\.js$/.test(name))).toEqual(
      [],
    );
  });

  it.each([
    ["behind the module proxy", () => `${PROXY_PREFIX}module/mf-manifest.json`],
    ["from http://localhost:<port>", () => `${localOrigin}/mf-manifest.json`],
  ])(
    "loads ./module of the same build %s and renders its page with the host's singletons",
    async (_, entry) => {
      await withHost(entry(), async (dom, errors) => {
        const page = await waitFor(
          () => dom.window.document.querySelector("[data-testid=module-page]"),
          () => JSON.stringify({ smoke: dom.window.fundusSmoke, errors }),
        );
        // usePlatform() of the host's module SDK, in a page the plugin loaded lazily.
        expect(page.textContent).toBe("Hello Ada from sample");
        expect(page.getAttribute("data-page-theme")).toBe("dark");
        // One toast store for both: a second copy of the components would keep the module's toast to itself.
        await waitFor(
          () => dom.window.document.body.textContent?.includes("A toast of the module"),
          () => `no toast in the host's toaster: ${JSON.stringify(errors)}`,
        );
        // The range of the installed module SDK, set by the build: the module's source has none.
        const [major, minor] = platformVersion.split(".");
        expect(dom.window.fundusSmoke).toEqual({ mounted: true, platform: `^${major}.${minor}` });
        expect(errors).toEqual([]);
      });
    },
    30_000,
  );

  it("refuses a module built against a newer singleton than the host provides", async () => {
    await withHost(`${PROXY_PREFIX}module-newer-react/mf-manifest.json`, async (dom) => {
      const smoke = await waitFor(
        () => dom.window.fundusSmoke,
        () => "the host did not report",
      );
      expect(smoke).toMatchObject({
        error: expect.stringMatching(
          /Version 19\.\d+\.\d+ .* shared singleton module react(?:\/jsx-runtime)? does not satisfy .* \^99\.0\.0/,
        ),
      });
      expect(dom.window.document.querySelector("[data-testid=module-page]")).toBeNull();
    });
  }, 30_000);
});

async function withHost(
  entry: string,
  check: (dom: JSDOM, errors: string[]) => Promise<void>,
): Promise<void> {
  const errors: string[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => errors.push(error.message));
  virtualConsole.on("error", (...args: unknown[]) => errors.push(args.map(String).join(" ")));
  const query = new URLSearchParams({ entry, platform: platformVersion });
  const dom = await JSDOM.fromURL(`${hostOrigin}/?${query}`, {
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    virtualConsole,
    // jsdom has no fetch; the Module Federation runtime fetches mf-manifest.json with it,
    // and TanStack Router checks for Response objects and restores the scroll position.
    beforeParse(window) {
      window.fetch = (input, init) =>
        fetch(new URL(input instanceof Request ? input.url : input.toString(), window.location.href), init);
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
