import { attempt, FundusError } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { loadRemote, registerRemotes } from "@module-federation/enhanced/runtime";
import { StrictMode } from "react";
import type { Root } from "react-dom/client";
import { bootHost } from "./bootHost.ts";
import type { IFederationRuntime } from "../interfaces/IFederationRuntime.ts";
import { watchHostAccess } from "./watchHostAccess.ts";
import { HostConsole } from "../components/HostConsole.tsx";
import { createHostI18n } from "./createHostI18n.ts";
import { fallbackLanguageOf } from "./fallbackLanguageOf.ts";
import { StartupErrorPage } from "../components/StartupErrorPage.tsx";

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
 * arrives. Without a session it hands over to `onUnauthenticated`; when
 * the platform cannot be read, it says so. Changed permissions update the
 * console in place; a changed list of modules shows a hint to reload;
 * another user or tenant, an ended session and signing out load the page
 * again.
 *
 * @param root The root the console renders into.
 * @param onUnauthenticated Shows what the browser without a session sees instead: the sign-in, which returns to the address.
 */
export async function startHost(root: Root, onUnauthenticated: () => void): Promise<void> {
  const browserLanguage = navigator.language;
  const fallbackLanguage = fallbackLanguageOf(browserLanguage);
  const started = await attempt(() =>
    start(root, createPlatformFetch({ language: fallbackLanguage }), browserLanguage),
  );
  if (started.isOk) return undefined;
  if (started.error instanceof FundusError && started.error.code === "unauthenticated") {
    return onUnauthenticated();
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
  watchHostAccess(host, () => location.reload());
  const handleSignedOut = (): void => {
    host.runtime.bus.close();
    host.events.close();
    location.assign("/");
  };
  root.render(
    <StrictMode>
      <HostConsole host={host} onSignedOut={handleSignedOut} />
    </StrictMode>,
  );
}

/** Loads the page again, to start the console once more. */
function handleRetry(): void {
  location.reload();
}
