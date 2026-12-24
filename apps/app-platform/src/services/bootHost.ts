import type { PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformClient, type IPlatformClient, moduleFetch } from "@fundusstack/platform-sdk";
import { QueryClient } from "@tanstack/react-query";
import type { IBootedHost } from "../interfaces/IBootedHost.ts";
import type { IBootHostArgs } from "../interfaces/IBootHostArgs.ts";
import { createHostI18n } from "./createHostI18n.ts";
import { createHostRouter } from "./createHostRouter.ts";
import { isHidden } from "./isHidden.ts";
import { readAccountPreferences } from "./readAccountPreferences.ts";
import { readDemoMode } from "./readDemoMode.ts";
import { readLocalModules } from "./readLocalModules.ts";
import { readModules } from "./readModules.ts";
import { readSession } from "./readSession.ts";
import { startModules } from "./startModules.ts";
import { startRuntime } from "./startRuntime.ts";
import { activeLocalModules, withLocalModules } from "./withLocalModules.ts";

/**
 * Reads the session, the demo mode and the modules of the tenant and the user's local
 * modules, starts loading every module and creates the router; it does not wait for the modules, which
 * add their pages and plugins as they arrive (`HostConsole` shows a loading
 * screen meanwhile). Rejects with the `FundusError` of `fetch` when the
 * platform cannot be read (`unauthenticated` without a session). Stories
 * boot the same way against MSW, with a memory history and a fake federation.
 *
 * @param input The platform API, the federation runtime and the browser's language.
 * @returns The booted host.
 */
export async function bootHost(input: IBootHostArgs): Promise<IBootedHost> {
  const { fetch, history } = input;
  const platformClient = createHostPlatformClient(fetch);
  const [initial, account, moduleList, demoMode] = await Promise.all([
    readSession(fetch, input.browserLanguage),
    readAccountPreferences(fetch),
    readModules(fetch),
    readDemoMode(platformClient),
  ]);
  // Local modules are only for development: when they cannot be read, the page loads the registered ones.
  const localModules = activeLocalModules(await readLocalModules(fetch, initial).catch(() => []));
  const { events, runtime, preferences } = startRuntime(initial, account, demoMode);
  const queryClient = createHostQueryClient();
  const { router } = createHostRouter({ queryClient, ...(history === undefined ? {} : { history }) });
  const session = { ...initial, language: preferences.get().language };
  const { access, modules } = startModules({
    input,
    session,
    moduleList: withLocalModules(moduleList, localModules),
    runtime,
    router,
  });
  return {
    access,
    moduleList,
    localModules,
    reload: input.reload ?? (() => location.reload()),
    modules,
    openedAt: router.latestLocation.pathname,
    i18n: createHostI18n(preferences.get().language),
    preferences,
    fetch,
    events,
    runtime,
    queryClient,
    router,
    platformClient,
  };
}

/** The query client of the page: a read the platform refused as unknown or hidden (`404`, `403`) answers the same again, so it shows at once. */
function createHostQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: (failures, error) => !isHidden(error) && failures < 3 } },
  });
}

/** The client of the platform with the session of the page. */
function createHostPlatformClient(fetch: PlatformFetch): IPlatformClient {
  return createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) });
}
