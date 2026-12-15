import type { PlatformFetch, PlatformToast } from "@fundusstack/module-sdk";
import {
  createEventStream,
  createPlatformRuntime,
  type IPlatformRuntime,
  type PlatformEventStream,
} from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch, type PlatformClient } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/ui";
import { QueryClient } from "@tanstack/react-query";
import type { RouterHistory } from "@tanstack/react-router";
import { createHostI18n, type HostI18n } from "../i18n/createHostI18n.ts";
import { createHostRouter } from "../router/createHostRouter.tsx";
import type { HostProduct, HostState } from "./interfaces.ts";
import { type FederationRuntime, loadProducts } from "./loadProducts.ts";
import { readProducts } from "./readProducts.ts";
import { readSession } from "./readSession.ts";

export interface BootHostInput {
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The Module Federation runtime the products' remotes load with. */
  readonly federation: FederationRuntime;
  /** `navigator.language`, for a user without a `locale`. */
  readonly browserLanguage: string;
  /** Browser history by default; stories pass a memory history. */
  readonly history?: RouterHistory;
}

/** Everything `HostConsole` renders: the state, the router and the clients of the page. */
export interface BootedHost extends HostState {
  /** The products the platform listed, as the access check compares them. */
  readonly products: readonly HostProduct[];
  readonly i18n: HostI18n;
  readonly fetch: PlatformFetch;
  readonly federation: FederationRuntime;
  readonly events: PlatformEventStream;
  /** The event bus, language and theme every product of the page shares. */
  readonly runtime: IPlatformRuntime;
  readonly queryClient: QueryClient;
  readonly router: ReturnType<typeof createHostRouter>["router"];
  /** The client of the hooks of `@fundusstack/platform-sdk/react` in the host's own pages. */
  readonly platformClient: PlatformClient;
}

/**
 * Reads the session and the products the user may use, loads their
 * remotes and builds the route tree once (ADR G-0011 §4.4). Throws the
 * `FundusError` of `fetch` when the platform cannot be read
 * (`unauthenticated` without a session). Stories boot the same way against
 * MSW, with a memory history and a fake runtime.
 */
export async function bootHost({
  fetch,
  federation,
  browserLanguage,
  history,
}: BootHostInput): Promise<BootedHost> {
  const session = await readSession(fetch, browserLanguage);
  const products = await readProducts(fetch);
  const i18n = createHostI18n(session.language);
  document.documentElement.lang = session.language;
  const events = createEventStream({ tenantId: session.tenant.id });
  // The host has one theme so far; `runtime.preferences.set` changes it for every product.
  const runtime = createPlatformRuntime({ server: events, language: session.language, theme: "light" });
  const queryClient = new QueryClient();
  const { router, loaded, unavailable } = createHostRouter({
    ...(await loadProducts({ session, products, federation, toast: showToast })),
    queryClient,
    ...(history === undefined ? {} : { history }),
  });
  const platformClient = createPlatformClient({
    platformUrl: location.origin,
    transport: moduleFetch(fetch),
  });
  return {
    session,
    products,
    loaded,
    unavailable,
    i18n,
    fetch,
    federation,
    events,
    runtime,
    queryClient,
    router,
    platformClient,
  };
}

/** A module's toast in the host's toaster. */
function showToast({ title, description, tone }: PlatformToast): void {
  const options = description === undefined ? {} : { description };
  if (tone === "success") toast.success(title, options);
  else if (tone === "danger") toast.error(title, options);
  else if (tone === "warning") toast.warning(title, options);
  else if (tone === "info") toast.info(title, options);
  else toast(title, options);
}
