// @vitest-environment node
import { rm } from "node:fs/promises";
import { createServer } from "node:net";
import { JSDOM, VirtualConsole } from "jsdom";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createModuleRsbuild, sampleModule, scratchOf } from "./buildHelpers.ts";

const SCRATCH = scratchOf("buildDevHost");

/** The configuration of a sample module with a page, a navigation item and a plugin for another module. */
const FILES = {
  "src/module.ts": [
    'import { defineModule, definePlugin, platformNavigationItems, platformRoutes } from "@fundusstack/module-sdk";',
    'import { serverTabs } from "./serverTabs.ts";',
    "export default defineModule({",
    '  slug: "x-invoices",',
    '  version: "1.2.0",',
    '  isEnabled: ({ permissions }) => permissions.has("x-invoices.use"),',
    "  plugins: [",
    '    definePlugin(platformRoutes, { load: () => import("./routes.tsx").then((file) => file.routes) }),',
    "    definePlugin(platformNavigationItems, {",
    '      meta: { label: { en: "Invoices", de: "Rechnungen" }, icon: "receipt", path: "/invoices" },',
    "    }),",
    "    definePlugin(serverTabs, {",
    '      meta: { label: { en: "Invoices", de: "Rechnungen" } },',
    '      load: () => import("./InvoicesTab.tsx").then((file) => file.InvoicesTab),',
    "    }),",
    "  ],",
    "});",
    "",
  ].join("\n"),
  "src/serverTabs.ts": [
    'import { defineExtensionPoint, localizedText, type } from "@fundusstack/module-sdk";',
    'import { z } from "zod";',
    "export const serverTabs = defineExtensionPoint({",
    '  id: "mcp-gateway.server.tabs",',
    "  version: 1,",
    '  kind: "component",',
    "  isMultiple: true,",
    '  description: "Tabs on the page of an MCP server.",',
    "  meta: z.object({ label: localizedText }),",
    "  props: type<{ serverId: string }>(),",
    "});",
    "",
  ].join("\n"),
  "src/routes.tsx": [
    'import { usePlatform, useLanguage } from "@fundusstack/module-sdk";',
    'import { createRoute } from "@tanstack/react-router";',
    "function Invoices() {",
    "  const { principal } = usePlatform();",
    "  const language = useLanguage();",
    '  return <h2>{language === "de" ? "Rechnungen" : `Invoices of ${principal.displayName}`}</h2>;',
    "}",
    'export const routes = (parentRoute) => [createRoute({ getParentRoute: () => parentRoute, path: "invoices", component: Invoices })];',
    "",
  ].join("\n"),
  "src/InvoicesTab.tsx": "export function InvoicesTab() {\n  return <p>Invoices of the server</p>;\n}\n",
};

let closers: (() => Promise<void>)[] = [];
let devHostOrigin: string;

/** A port no server listens on now. */
async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (typeof address !== "object" || address === null) throw new Error("No port.");
  return address.port;
}

/** Opens `path` of the development host in JSDOM, with the developer's settings in its storage. */
async function open(path: string, settings?: object): Promise<{ dom: JSDOM; errors: string[] }> {
  const errors: string[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => errors.push(error.message));
  virtualConsole.on("error", (...args: unknown[]) => errors.push(args.map(String).join(" ")));
  const dom = await JSDOM.fromURL(`${devHostOrigin}${path}`, {
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    virtualConsole,
    // jsdom has no fetch; the Module Federation runtime fetches mf-manifest.json with it.
    beforeParse(window) {
      window.fetch = (input, init) =>
        fetch(new URL(input instanceof Request ? input.url : input.toString(), window.location.href), init);
      Object.assign(window, { Response, Request, Headers, scrollTo: () => {} });
      if (settings !== undefined)
        window.localStorage.setItem("fundus-dev-host:x-invoices", JSON.stringify(settings));
    },
  });
  closers.push(async () => dom.window.close());
  return { dom, errors };
}

/** Waits until `find` returns something, or fails with the page's text and errors. */
async function waitFor<T>(dom: JSDOM, errors: string[], find: () => T | null | undefined): Promise<T> {
  const deadline = Date.now() + 20_000;
  for (;;) {
    const found = find();
    if (found) return found;
    if (Date.now() > deadline) {
      throw new Error(`Timed out: ${dom.window.document.body.textContent} ${errors.join("; ")}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

beforeAll(async () => {
  const root = await sampleModule(SCRATCH, "devHost", FILES);
  const port = await freePort();
  const dev = await createModuleRsbuild(
    root,
    { mode: "development", server: { host: "127.0.0.1" } },
    { port: 0, devHost: { port } },
  );
  const devServer = await dev.startDevServer();
  closers.push(() => devServer.server.close());
  devHostOrigin = `http://127.0.0.1:${port}`;
}, 60_000);

afterAll(async () => {
  for (const close of closers.toReversed()) await close();
  closers = [];
  await rm(SCRATCH, { recursive: true, force: true });
});

describe("the development host of pnpm dev", () => {
  it("loads the module through Module Federation and shows its page, navigation and plugins", async () => {
    const { dom, errors } = await open("/x-invoices/invoices", {
      permissions: ["x-invoices.use"],
      language: "en",
      theme: "dark",
    });
    const { document } = dom.window;
    const heading = await waitFor(dom, errors, () => document.querySelector("main h2"));
    expect(heading.textContent).toBe("Invoices of Test User");
    expect(document.querySelector("h1")?.textContent).toBe("Development host: x-invoices 1.2.0");
    expect([...document.querySelectorAll("nav a")].map((link) => link.textContent)).toEqual([
      "Home",
      "Invoices",
    ]);
    const tab = await waitFor(dom, errors, () =>
      [...document.querySelectorAll("p")].find(
        (paragraph) => paragraph.textContent === "Invoices of the server",
      ),
    );
    expect(tab.closest("section")?.getAttribute("aria-label")).toBe("mcp-gateway.server.tabs");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.querySelectorAll('[role="alert"]')).toHaveLength(0);
  }, 30_000);

  it("runs the checks of the host: without its permission the module is off", async () => {
    const { dom, errors } = await open("/x-invoices/invoices", {
      permissions: [],
      language: "de",
      theme: "light",
    });
    const { document } = dom.window;
    await waitFor(dom, errors, () => document.querySelector("nav"));
    expect([...document.querySelectorAll("nav a")].map((link) => link.textContent)).toEqual(["Home"]);
    expect(document.querySelector("main h2")).toBeNull();
    expect(document.documentElement.lang).toBe("de");
  }, 30_000);
});
