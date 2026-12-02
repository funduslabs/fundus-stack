import { type Browser, type BrowserContext, chromium, type Page } from "playwright";
import { createTestClient } from "../createTestClient.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { applicationRedirectUri } from "../oauth/applicationRedirectUri.ts";
import { requireTenant } from "../requireTenant.ts";
import { resolveTestHosts } from "./resolveTestHosts.ts";
import { testBaseHost } from "../testBaseHost.ts";

/** Chromium of this Cucumber process, launched by the first scenario that needs it. */
let launched: Promise<Browser> | undefined;

/** Chromium (Playwright), headless; one per process, each principal gets a context of its own per scenario. */
function browser(): Promise<Browser> {
  launched ??= chromium.launch();
  return launched;
}

/** Closes Chromium after the run, if a scenario launched it. */
export async function closeRealBrowser(): Promise<void> {
  if (launched !== undefined) await (await launched).close();
}

/**
 * The origin of a tenant as the service sees a browser's requests: its
 * host and the service's port, over HTTP. Issuers and `resource` URLs
 * use it.
 */
export function serviceOriginOf(world: PlatformWorld, tenant: string): string {
  return `http://${requireTenant(world, tenant).host}:${world.environment.service.port}`;
}

/**
 * The origin of a tenant in the real browser: the same over HTTPS, as an
 * installation serves it. The session cookies are `Secure`, which a
 * browser keeps for secure origins only; the test answers these requests
 * from the service over HTTP (see `openContext`).
 */
export function browserOriginOf(world: PlatformWorld, tenant: string): string {
  return serviceOriginOf(world, tenant).replace(/^http:/u, "https:");
}

/**
 * The page of a principal's real browser in this scenario: a context of its
 * own (no cookies of the API steps, so it starts signed out), sent from a
 * client address of its own (`X-Forwarded-For`, trusted from 127.0.0.1)
 * and with the applications' loopback redirect URI answered by the test:
 * the browser stops there and the scenario reads the redirect, as a native
 * client would. The last page used is current.
 */
export async function realBrowserPage(world: PlatformWorld, principal: string): Promise<Page> {
  let context = world.browserContexts.get(principal);
  if (context === undefined) {
    context = await openContext(world);
    world.browserContexts.set(principal, context);
  }
  const page = context.pages()[0] ?? (await context.newPage());
  world.browserPage = page;
  return page;
}

/** The page the scenario used last in a real browser. */
export function currentRealBrowserPage(world: PlatformWorld): Page {
  if (world.browserPage === undefined) throw new Error("The scenario opened no page in a real browser.");
  return world.browserPage;
}

/**
 * A browser context whose `https://*.platform.test` requests the test
 * forwards to the service over HTTP, like a TLS-terminating proxy, and
 * whose redirects it follows in the page, back on HTTPS for the tenant origin.
 */
async function openContext(world: PlatformWorld): Promise<BrowserContext> {
  resolveTestHosts();
  const context = await (
    await browser()
  ).newContext({
    extraHTTPHeaders: { "x-forwarded-for": createTestClient().clientAddress },
    locale: "en-US",
  });
  context.on("console", (message) => {
    if (message.type() === "error") world.browserErrors.push(message.text());
  });
  context.on("requestfailed", (request) => {
    // Without the query: it can hold a code or a token.
    const { origin, pathname } = new URL(request.url());
    world.browserErrors.push(
      `${request.method()} ${origin}${pathname} failed: ${request.failure()?.errorText ?? ""}`,
    );
  });
  await context.route(
    (url) => url.protocol === "https:" && url.hostname.endsWith(`.${testBaseHost}`),
    async (route) => {
      const request = route.request();
      // The realtime stream does not end, so it cannot be answered as a whole: 204 tells the page not to reconnect.
      if (new URL(request.url()).pathname === "/api/platform/v1/events")
        return route.fulfill({ status: 204 });
      const body = request.postDataBuffer();
      const headers = new Headers(await request.allHeaders());
      for (const name of ["host", "content-length", "connection"]) headers.delete(name);
      let response: Response;
      try {
        response = await fetch(request.url().replace(/^https:/u, "http:"), {
          method: request.method(),
          headers,
          redirect: "manual",
          ...(body === null ? {} : { body: new Uint8Array(body) }),
        });
      } catch {
        // The scenario or the service ended meanwhile.
        return route.abort().catch(() => {});
      }
      const answered: Record<string, string> = {};
      response.headers.forEach((value, name) => {
        if (name !== "set-cookie" && name !== "content-encoding" && name !== "content-length")
          answered[name] = value;
      });
      const cookies = response.headers.getSetCookie();
      if (cookies.length > 0) answered["set-cookie"] = cookies.join("\n");
      const location = answered["location"];
      if (location !== undefined && response.status >= 300 && response.status < 400) {
        // Chromium does not route the request of a fulfilled redirect, so the page navigates itself.
        const target = location.replace(/^http:(\/\/[^/]*\.platform\.test)/u, "https:$1");
        const html = `<!doctype html><meta http-equiv="refresh" content="0;url=${target.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}">`;
        await response.body?.cancel();
        return route.fulfill({
          status: 200,
          headers: { ...answered, "content-type": "text/html" },
          body: html,
        });
      }
      const answer = await response.arrayBuffer().catch(() => undefined);
      if (answer === undefined) return route.abort().catch(() => {});
      await route
        .fulfill({ status: response.status, headers: answered, body: Buffer.from(answer) })
        .catch(() => {});
    },
  );
  const redirect = new URL(applicationRedirectUri);
  await context.route(`${redirect.origin}/**`, async (route) => {
    world.browserRedirects.push(route.request().url());
    await route.fulfill({
      status: 200,
      contentType: "text/plain",
      body: "The application received the redirect.",
    });
  });
  return context;
}
