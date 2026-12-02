import { FundusError } from "@funduslabs/core";
import {
  createEventStream,
  createPlatformFetch,
  type PlatformFetch,
  type PlatformToast,
} from "@funduslabs/module-sdk";
import { createPlatformClient, moduleFetch } from "@funduslabs/platform-sdk";
import { PlatformClientProvider } from "@funduslabs/platform-sdk/react";
import { Toaster, toast, TooltipProvider } from "@funduslabs/ui";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { authPageOf } from "./auth/authPaths.ts";
import { renderAuthPage } from "./auth/renderAuthPage.tsx";
import { signInPathFor } from "./auth/returnTargetOf.ts";
import type { FederationRuntime } from "./bootstrap/loadProducts.ts";
import { loadProducts } from "./bootstrap/loadProducts.ts";
import { readProducts } from "./bootstrap/readProducts.ts";
import { readSession } from "./bootstrap/readSession.ts";
import { watchAccess } from "./bootstrap/watchAccess.ts";
import { HostProvider } from "./host/HostContext.tsx";
import { createHostI18n } from "./i18n/createHostI18n.ts";
import { StartupErrorPage } from "./pages/StartupErrorPage.tsx";
import { createHostRouter } from "./router/createHostRouter.tsx";
import { FederationProvider } from "./slots/FederationContext.tsx";

/**
 * Events after which the host checks access at once (ADR G-0016 §4.4):
 * license and access changes, as far as the platform delivers them to this
 * session. Admins receive them for the changes they make themselves, so the
 * page loads again only when the check sees that this user's access changed.
 */
const ACCESS_EVENTS = [
  "license.*",
  "permission.assigned",
  "permission.unassigned",
  "role.assigned",
  "role.unassigned",
  "role.updated",
  "role.deleted",
  "team.member_added",
  "team.member_removed",
] as const;

/** Events after which the host starts again without asking. */
const RESTART_EVENTS = ["session.revoked"] as const;

/** The Module Federation runtime of the page. */
const federation: FederationRuntime = {
  registerRemotes: (remotes) => registerRemotes(remotes),
  loadRemote: (id) => loadRemote(id),
};

/**
 * Starts the console after sign-in (ADR G-0011 §4.4): reads the session and
 * the products the user may use, registers and loads their remotes, builds
 * the route tree once and renders the layout with the router. The screens
 * before the console (sign-in, consent, invitation) start without it.
 * Without a session it shows the sign-in, which returns to the address;
 * when the platform or the route tree fails, it says so. When
 * license or access events arrive, or the periodic access check sees a
 * change, the page loads again, which discards the router, the query cache
 * and every remote's state.
 */
export async function startHost(element: HTMLElement): Promise<void> {
  const root = createRoot(element);
  const browserLanguage = navigator.language;
  const fallbackLanguage = browserLanguage.toLowerCase().startsWith("de") ? "de" : "en";
  const authPage = authPageOf(location.pathname);
  if (authPage !== undefined) return renderAuthPage(root, authPage, fallbackLanguage);
  try {
    await start(root, createPlatformFetch({ language: fallbackLanguage }), browserLanguage);
  } catch (error) {
    // Without a session: sign in here and come back to this address.
    if (error instanceof FundusError && error.code === "unauthenticated") {
      history.replaceState(null, "", signInPathFor(`${location.pathname}${location.search}${location.hash}`));
      return renderAuthPage(root, "signIn", fallbackLanguage);
    }
    console.error(error);
    root.render(
      <StrictMode>
        <StartupErrorPage i18n={createHostI18n(fallbackLanguage)} onRetry={() => location.reload()} />
      </StrictMode>,
    );
  }
}

/** Reads the platform, loads the products and renders the console; throws when it cannot start. */
async function start(root: Root, fetch: PlatformFetch, browserLanguage: string): Promise<void> {
  const session = await readSession(fetch, browserLanguage);
  const products = await readProducts(fetch);
  const i18n = createHostI18n(session.language);
  document.documentElement.lang = session.language;
  const events = createEventStream({ tenantId: session.tenant.id });
  const queryClient = new QueryClient();
  const { router, loaded, unavailable } = createHostRouter({
    ...(await loadProducts({ session, products, federation, events, toast: showToast })),
    queryClient,
  });
  for (const product of unavailable)
    console.warn(`${product.product.slug} is unavailable: ${product.reason}`);
  // jsdom and old browsers have no EventSource; the access check below still runs.
  const streaming = typeof EventSource === "function";
  if (streaming) {
    for (const type of RESTART_EVENTS) events.subscribe(type, () => location.reload());
  }
  watchAccess({
    fetch,
    session,
    products,
    onChange: () => location.reload(),
    ...(streaming
      ? { checkOn: (check: () => void) => ACCESS_EVENTS.forEach((type) => events.subscribe(type, check)) }
      : {}),
  });
  const signOut = () => {
    fetch("/api/platform/v1/auth/sessions/current", { method: "DELETE" }).then(
      () => {
        events.close();
        location.assign("/");
      },
      (error: unknown) => {
        // A session that already ended is signed out; anything else can be retried.
        if (error instanceof FundusError && error.code === "unauthenticated") location.assign("/");
        else toast.error(i18n.t("shell.signOutFailed"));
      },
    );
  };
  // The client of the hooks of `@funduslabs/platform-sdk/react` in the host's own pages.
  const platformClient = createPlatformClient({
    platformUrl: location.origin,
    transport: moduleFetch(fetch),
  });
  root.render(
    <StrictMode>
      <HostProvider value={{ session, loaded, unavailable, i18n, fetch, signOut }}>
        <FederationProvider runtime={federation}>
          <QueryClientProvider client={queryClient}>
            <PlatformClientProvider
              client={platformClient}
              tenantId={session.tenant.id}
              principalId={session.principal.id}
            >
              <TooltipProvider>
                <RouterProvider router={router} />
                <Toaster />
              </TooltipProvider>
            </PlatformClientProvider>
          </QueryClientProvider>
        </FederationProvider>
      </HostProvider>
    </StrictMode>,
  );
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
