import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { toast } from "@fundusstack/ui";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { authPageOf } from "./auth/authPaths.ts";
import { renderAuthPage } from "./auth/renderAuthPage.tsx";
import { signInPathFor } from "./auth/returnTargetOf.ts";
import { bootHost } from "./bootstrap/bootHost.ts";
import type { FederationRuntime } from "./bootstrap/loadProducts.ts";
import { watchAccess } from "./bootstrap/watchAccess.ts";
import { HostConsole } from "./host/HostConsole.tsx";
import { createHostI18n } from "./i18n/createHostI18n.ts";
import { StartupErrorPage } from "./pages/StartupErrorPage.tsx";

/**
 * Events after which the host checks access at once (ADR G-0016 §4.4):
 * enablement and access changes, as far as the platform delivers them to this
 * session. Admins receive them for the changes they make themselves, so the
 * page loads again only when the check sees that this user's access changed.
 */
const ACCESS_EVENTS = [
  "platform.product.*",
  "platform.permission.assigned",
  "platform.permission.unassigned",
  "platform.role.assigned",
  "platform.role.unassigned",
  "platform.role.updated",
  "platform.role.deleted",
  "platform.team.member_added",
  "platform.team.member_removed",
] as const;

/** Events after which the host starts again without asking. */
const RESTART_EVENTS = ["platform.session.revoked"] as const;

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
 * product or access events arrive, or the periodic access check sees a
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
  const host = await bootHost({ fetch, federation, browserLanguage });
  const { session, products, unavailable, i18n, events } = host;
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
        host.runtime.bus.close();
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
  root.render(
    <StrictMode>
      <HostConsole host={host} signOut={signOut} />
    </StrictMode>,
  );
}
