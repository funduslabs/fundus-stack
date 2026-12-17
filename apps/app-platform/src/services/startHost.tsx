import { err, FundusError, ok } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { toast } from "@fundusstack/ui";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { authPageOf } from "../modules/identity/services/authPageOf.ts";
import { renderAuthPage } from "../modules/identity/services/renderAuthPage.tsx";
import { signInPathFor } from "../modules/identity/services/signInPathFor.ts";
import { bootHost } from "./bootHost.ts";
import type { IBootedHost } from "../interfaces/IBootedHost.ts";
import type { IFederationRuntime } from "../interfaces/IFederationRuntime.ts";
import { watchAccess } from "./watchAccess.ts";
import { HostConsole } from "../components/HostConsole.tsx";
import { createHostI18n } from "./createHostI18n.ts";
import { StartupErrorPage } from "../pages/StartupErrorPage.tsx";

/**
 * Events after which the host checks access at once: enablement, module
 * and access changes, as far as the platform delivers them to this
 * session. Admins receive them for the changes they make themselves, so
 * the console changes only when the check sees that this user's access or
 * the tenant's modules changed.
 */
const ACCESS_EVENTS = [
  "platform.product.*",
  "platform.customer_module.*",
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

/**
 * The Module Federation runtime of the page.
 *
 * @returns The parts of the runtime the host uses.
 */
function federationRuntime(): IFederationRuntime {
  return { registerRemotes: (remotes) => registerRemotes([...remotes]), loadRemote: (id) => loadRemote(id) };
}

/**
 * Starts the console after sign-in: reads the session and the modules of
 * the tenant, loads every module's configuration in parallel and renders
 * the layout with the router, which adds each module's pages as it
 * arrives. The screens before the console (sign-in, consent, invitation)
 * start without it. Without a session it shows the sign-in, which returns
 * to the address; when the platform cannot be read, it says so. Changed
 * permissions update the console in place; a changed list of modules shows
 * a hint to reload; another user or tenant, an ended session and signing
 * out load the page again.
 *
 * @param element The element the console renders into.
 */
export async function startHost(element: HTMLElement): Promise<void> {
  const root = createRoot(element);
  const browserLanguage = navigator.language;
  const fallbackLanguage = browserLanguage.toLowerCase().startsWith("de") ? "de" : "en";
  const authPage = authPageOf(location.pathname);
  if (authPage !== undefined) return renderAuthPage(root, authPage, fallbackLanguage);
  const started = await start(
    root,
    createPlatformFetch({ language: fallbackLanguage }),
    browserLanguage,
  ).then(
    () => ok(undefined),
    (error: unknown) => err(error),
  );
  if (started.isOk) return undefined;
  // Without a session: sign in here and come back to this address.
  if (started.error instanceof FundusError && started.error.code === "unauthenticated") {
    history.replaceState(null, "", signInPathFor(`${location.pathname}${location.search}${location.hash}`));
    return renderAuthPage(root, "signIn", fallbackLanguage);
  }
  // The browser's own report: the console of its developer tools shows it.
  reportError(started.error);
  return root.render(
    <StrictMode>
      <StartupErrorPage i18n={createHostI18n(fallbackLanguage)} onRetry={handleRetry} />
    </StrictMode>,
  );
}

/** Reads the platform, starts loading the modules and renders the console; throws when it cannot start. */
async function start(root: Root, fetch: PlatformFetch, browserLanguage: string): Promise<void> {
  const host = await bootHost({ fetch, federation: federationRuntime(), browserLanguage });
  const { events } = host;
  // The texts in the language of the moment: the user may have changed it on their profile.
  const i18n = { t: (key: string) => createHostI18n(host.preferences.get().language).t(key) };
  // jsdom and old browsers have no EventSource; the access check below still runs.
  const isStreaming = typeof EventSource === "function";
  if (isStreaming) {
    for (const type of RESTART_EVENTS) events.subscribe(type, () => location.reload());
  }
  watchHostAccess(host, fetch, i18n);
  const handleSignedOut = (): void => {
    host.runtime.bus.close();
    events.close();
    location.assign("/");
  };
  root.render(
    <StrictMode>
      <HostConsole host={host} onSignedOut={handleSignedOut} />
    </StrictMode>,
  );
}

/**
 * Checks the user's access while the page is open: another user, tenant or
 * an ended session loads the page again, other permissions update the
 * console, and a changed list of modules offers to reload.
 *
 * @param host The booted host.
 * @param fetch The platform API with the session of the page.
 * @param i18n The texts in the language of the moment.
 */
function watchHostAccess(
  host: IBootedHost,
  fetch: PlatformFetch,
  i18n: { readonly t: (key: string) => string },
): void {
  const { events } = host;
  // jsdom and old browsers have no EventSource; the access check still runs.
  const isStreaming = typeof EventSource === "function";
  watchAccess({
    fetch,
    session: host.access.session(),
    modules: host.moduleList,
    onRestart: () => location.reload(),
    onPermissions: host.access.setPermissions,
    onModules: () =>
      toast(i18n.t("modules.changed"), {
        variant: "info",
        duration: Number.POSITIVE_INFINITY,
        action: { label: i18n.t("module.reload"), onClick: () => location.reload() },
      }),
    ...(isStreaming
      ? { checkOn: (check: () => void) => ACCESS_EVENTS.forEach((type) => events.subscribe(type, check)) }
      : {}),
  });
}

/** Loads the page again, to start the console once more. */
function handleRetry(): void {
  location.reload();
}
