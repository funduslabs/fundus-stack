// @vitest-environment node
import { rm } from "node:fs/promises";
import { createServer } from "node:net";
import { type Browser, chromium, type Page } from "playwright";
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
let browser: Browser;

/** A port no server listens on now. */
async function freePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (typeof address !== "object" || address === null) throw new Error("No port.");
  return address.port;
}

/** Opens `path` of the development host in Chromium, with the developer's settings in its storage. */
async function open(path: string, settings: object): Promise<Page> {
  const context = await browser.newContext();
  closers.push(() => context.close());
  await context.addInitScript(
    (stored) => localStorage.setItem("fundus-dev-host:x-invoices", stored),
    JSON.stringify(settings),
  );
  const page = await context.newPage();
  await page.goto(`${devHostOrigin}${path}`);
  return page;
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
  browser = await chromium.launch();
  closers.push(() => browser.close());
}, 60_000);

afterAll(async () => {
  for (const close of closers.toReversed()) await close();
  closers = [];
  await rm(SCRATCH, { recursive: true, force: true });
}, 30_000);

describe("the development host of pnpm dev", () => {
  it("loads the module through Module Federation and shows its page, navigation and plugins", async () => {
    const page = await open("/x-invoices/invoices", {
      permissions: ["x-invoices.use"],
      language: "en",
      theme: "dark",
    });
    await page.locator("main h2").waitFor({ timeout: 20_000 });
    expect(await page.locator("main h2").textContent()).toBe("Invoices of Test User");
    expect(await page.locator("h1").textContent()).toBe("Development host: x-invoices 1.2.0");
    expect(await page.locator("nav a").allTextContents()).toEqual(["Home", "Invoices"]);
    const tabs = page.getByRole("region", { name: "mcp-gateway.server.tabs" });
    await tabs.getByText("Invoices of the server", { exact: true }).waitFor({ timeout: 20_000 });
    expect(await page.locator("html").getAttribute("data-theme")).toBe("dark");
    expect(await page.getByRole("alert").count()).toBe(0);
  }, 30_000);

  it("runs the checks of the host: without its permission the module is off", async () => {
    const page = await open("/x-invoices/invoices", { permissions: [], language: "de", theme: "light" });
    await page.locator("nav").waitFor({ timeout: 20_000 });
    expect(await page.locator("nav a").allTextContents()).toEqual(["Start"]);
    expect(await page.locator("main h2").count()).toBe(0);
    expect(await page.locator("html").getAttribute("lang")).toBe("de");
  }, 30_000);
});
