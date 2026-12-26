import { FundusError } from "@fundusstack/platform-sdk/core";
import type { Language } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import { uncoveredRoutes } from "@fundusstack/module-sdk/testing";
import { createMemoryHistory } from "@tanstack/react-router";
import { useState } from "react";
import { action } from "storybook/actions";
import { authPageOf } from "../../src/modules/identity/services/authPageOf.ts";
import { createAuthPage } from "../../src/modules/identity/services/createAuthPage.tsx";
import { signInPathFor } from "../../src/modules/identity/services/signInPathFor.ts";
import type { IBootedHost } from "../../src/interfaces/IBootedHost.ts";
import { bootHost } from "../../src/services/bootHost.ts";
import { watchHostAccess } from "../../src/services/watchHostAccess.ts";
import { HostConsole } from "../../src/components/HostConsole.tsx";
import { createHostI18n } from "../../src/services/createHostI18n.ts";
import { StartupErrorPage } from "../../src/components/StartupErrorPage.tsx";
import { sampleFederation } from "./sampleModules.tsx";

/** `parameters.route` of a route story (`routeStories.tsx`). */
export interface RouteParameter {
  /** The address the story opens, with query and fragment (`/organization/users/01900000-0000-7626-8f62-000000000000`). */
  readonly path: string;
  /** The page's level-1 heading once its data has loaded; tests and end-to-end runs wait for it. */
  readonly heading: string;
  /** The name of the dialog the address opens (`?action=…`); tests wait for it too. */
  readonly dialog?: string;
  /** The browser's language: of the screens before the console, and of a user without a `locale`. */
  readonly language?: Language;
}

/** What `routeLoader` hands the story: the booted console, or why it could not start. */
export type RouteLoaded = { readonly host: IBootedHost } | { readonly startupError: unknown } | {};

const URL_BASE = "http://story.invalid";

/** The route parameter of a story's parameters. */
function routeOf(parameters: Record<string, unknown>): RouteParameter {
  return parameters["route"] as RouteParameter;
}

/**
 * A Storybook loader that boots the console as `startHost` does, at
 * `parameters.route.path` in a memory history: the session and products
 * from the platform API (the story's MSW handlers) and the sample product
 * from `sampleFederation`. The screens before the console need no boot.
 */
export async function routeLoader({ parameters }: { readonly parameters: Record<string, unknown> }) {
  const { path, language = "en" } = routeOf(parameters);
  if (authPageOf(new URL(path, URL_BASE).pathname) !== undefined) return {};
  try {
    const host = await bootHost({
      fetch: createPlatformFetch({ language }),
      federation: sampleFederation,
      browserLanguage: language,
      history: createMemoryHistory({ initialEntries: [path] }),
      // Loading the page again would start the story anew: counted on the page instead (`storyReloads`), for the module tests.
      reload: () => {
        Reflect.set(window, "storyReloads", Number(Reflect.get(window, "storyReloads") ?? 0) + 1);
        action("reload")();
      },
    });
    // As `startHost` does; starting again is counted on the page instead (`storyRestarts`), for the module tests.
    watchHostAccess(host, () => {
      Reflect.set(window, "storyRestarts", Number(Reflect.get(window, "storyRestarts") ?? 0) + 1);
      action("restart")();
    });
    // `test/stories.spec.ts` asks the booted console which of its routes no story opens.
    Reflect.set(window, "uncoveredHostRoutes", async (paths: readonly string[]) => {
      await host.modules.settled;
      return uncoveredRoutes(host.router, paths);
    });
    // The module tests read where the console is (`router`) and what its caches hold (`queryClient`).
    Reflect.set(window, "storyHost", host);
    return { host };
  } catch (startupError) {
    return { startupError };
  }
}

/**
 * Renders what the page shows at `parameters.route.path`: the console, a
 * screen before it, the sign-in without a session, or the startup error.
 * Leaving and signing out are actions instead of navigations.
 */
export function RouteStory({
  loaded,
  parameters,
}: {
  loaded: RouteLoaded;
  parameters: Record<string, unknown>;
}) {
  const { path, language = "en" } = routeOf(parameters);
  if ("host" in loaded) return <HostConsole host={loaded.host} onSignedOut={action("signedOut")} />;
  if ("startupError" in loaded) {
    if (loaded.startupError instanceof FundusError && loaded.startupError.code === "unauthenticated") {
      return <AuthPage path={signInPathFor(path)} language={language} />;
    }
    return <StartupErrorPage i18n={createHostI18n(language)} onRetry={action("retry")} />;
  }
  return <AuthPage path={path} language={language} />;
}

/**
 * A screen before the console at `path`, built once. Leaving it shows where
 * the browser would have gone instead, and adds the target to `storyLeaves`
 * on the page, for the module tests.
 */
function AuthPage({ path, language }: { path: string; language: Language }) {
  const [left, setLeft] = useState<string | undefined>(undefined);
  const [{ element }] = useState(() => {
    const url = new URL(path, URL_BASE);
    return createAuthPage({
      page: authPageOf(url.pathname) ?? "signIn",
      language,
      search: url.search,
      hash: url.hash,
      leave: (target) => {
        const leaves: unknown = Reflect.get(window, "storyLeaves");
        Reflect.set(window, "storyLeaves", [...(Array.isArray(leaves) ? leaves : []), target]);
        action("leave")(target);
        setLeft(target);
      },
    });
  });
  if (left === undefined) return element;
  return (
    <main className="p-8">
      <h1>Left for {left}</h1>
    </main>
  );
}
