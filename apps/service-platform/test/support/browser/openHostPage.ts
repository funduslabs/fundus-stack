import { CookieJar, JSDOM, VirtualConsole } from "jsdom";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { createTestClient } from "../createTestClient.ts";
import type { HostPage } from "../interfaces/HostPage.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../requirePrincipal.ts";
import { requireTenant } from "../requireTenant.ts";
import { resolveTestHosts } from "./resolveTestHosts.ts";

/** Name of the user session cookie. */
const SESSION_COOKIE = "__Host-fundus_session";

/**
 * Opens a path of the host `app-platform` on a tenant's origin in jsdom,
 * as a principal's browser (or the scenario's own, "I"): the page the service serves, its scripts and
 * the remotes it loads below `/_modules/` run as in a browser, with the
 * client's session cookie. jsdom has no `fetch`; the page gets Node's,
 * with the cookie and an address of its own added: like the real browser of
 * `realBrowser.ts`, the page is a client of its own, so its requests do not
 * share the rate limit of the principal's API calls. Waits until
 * the host rendered its layout or a page that says why it could not, and
 * keeps the page in the world until the scenario ends.
 */
export async function openHostPage(
  world: PlatformWorld,
  input: { principal?: string; tenant: string; path: string },
): Promise<HostPage> {
  resolveTestHosts();
  const client =
    input.principal === undefined ? world.client : requirePrincipal(world, input.principal).client;
  const address = createTestClient().clientAddress;
  const tenant = requireTenant(world, input.tenant);
  const origin = `http://${tenant.host}`;
  const errors: string[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (error) => errors.push(error.message));
  virtualConsole.on("error", (...args: unknown[]) => errors.push(args.map(String).join(" ")));
  const session = client.cookies.get(tenant.host)?.get(SESSION_COOKIE);
  // The page is served over HTTP here, where a browser keeps no `__Host-` cookie: the jar skips the prefix rules.
  const cookieJar = new CookieJar(undefined, { prefixSecurity: "unsafe-disabled" });
  if (session !== undefined) {
    cookieJar.setCookieSync(`${SESSION_COOKIE}=${encodeURIComponent(session)}; Path=/; HttpOnly`, origin);
  }
  const page = await JSDOM.fromURL(new URL(input.path, origin).href, {
    runScripts: "dangerously",
    resources: "usable",
    pretendToBeVisual: true,
    virtualConsole,
    cookieJar,
    beforeParse(window) {
      window.fetch = async (resource, init) => {
        const request = new Request(
          resource instanceof Request ? resource : new URL(String(resource), origin),
          init,
        );
        const headers = new Headers(request.headers);
        const cookie = cookieJar.getCookieStringSync(request.url);
        if (cookie !== "") headers.set("cookie", cookie);
        // A browser names the page's origin on every write; an installation serves it over HTTPS.
        if (request.method !== "GET" && request.method !== "HEAD") {
          headers.set("origin", origin.replace(/^http:/u, "https:"));
        }
        headers.set("x-forwarded-for", address);
        return fetch(new Request(request, { headers }));
      };
      // Node's fetch classes, and its abort signals, which Node's Request accepts (jsdom's it refuses).
      Object.assign(window, { Response, Request, Headers, AbortController, AbortSignal, scrollTo: () => {} });
      window.Element.prototype.scrollIntoView = () => {};
      // Radix measures controls (switches, radio buttons) with ResizeObserver, which jsdom lacks.
      Object.assign(window, {
        ResizeObserver: class {
          observe() {}
          unobserve() {}
          disconnect() {}
        },
      });
    },
  });
  const openedBy = {
    tenant: input.tenant,
    ...(input.principal === undefined ? {} : { principal: input.principal }),
  };
  const opened: HostPage = { window: page.window, errors, openedBy };
  world.hostPages.push(opened);
  await waitUntil(
    () => page.window.document.querySelector("[data-slot=app-shell], [data-slot=auth-layout]") ?? undefined,
    {
      timeoutMs: 15_000,
      intervalMs: 50,
      description: `the host page ${input.path} to render (${errors.join("; ")})`,
    },
  );
  return opened;
}
