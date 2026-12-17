import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { toast } from "@fundusstack/ui";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { authPageOf } from "../auth/authPaths.ts";
import { renderAuthPage } from "../auth/renderAuthPage.tsx";
import { signInPathFor } from "../auth/returnTargetOf.ts";
import { bootHost } from "./bootHost.ts";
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
  const handleSignOut = () => {
    fetch("/api/platform/v1/auth/sessions/current", { method: "DELETE" }).then(
      () => {
        host.runtime.bus.close();
        events.close();
        location.assign("/");
      },
      (error: unknown) => {
        // A session that already ended is signed out; anything else can be retried.
        if (error instanceof FundusError && error.code === "unauthenticated") location.assign("/");
        else toast(i18n.t("shell.signOutFailed"), { variant: "error" });
      },
    );
  };
  root.render(
    <StrictMode>
      <HostConsole host={host} onSignOut={handleSignOut} />
    </StrictMode>,
  );
}
