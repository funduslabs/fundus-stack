import type { PlatformFetch, PlatformToast } from "@fundusstack/module-sdk";
import {
  createEventStream,
  createPlatformRuntime,
  type IPlatformRuntime,
  type IPluginFallbacks,
  type PlatformEventStream,
} from "@fundusstack/module-sdk/host";
import { createPlatformClient, moduleFetch, type PlatformClient } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/ui";
import { QueryClient } from "@tanstack/react-query";
import type { RouterHistory } from "@tanstack/react-router";
import { PluginFailed } from "../components/PluginFailed.tsx";
import { PluginLoading } from "../components/PluginLoading.tsx";
import { createHostI18n, type HostI18n } from "../i18n/createHostI18n.ts";
import type { IHostPreferences } from "../interfaces/IHostPreferences.ts";
import type { IHostPreferencesStore } from "../interfaces/IHostPreferencesStore.ts";
import { createHostRouter, mountModules } from "../router/createHostRouter.tsx";
import { createHostPreferences } from "../services/createHostPreferences.ts";
import { createModuleHost, type ModuleHost } from "./createModuleHost.ts";
import { createAccess } from "./createAccess.ts";
import { createChangeQueue } from "./createChangeQueue.ts";
import type { FederationRuntime, HostAccess, HostModule, HostSession } from "./interfaces.ts";
import { readAccountPreferences } from "./readAccountPreferences.ts";
import { readModules } from "./readModules.ts";
import { readSession } from "./readSession.ts";
import { watchModuleRoutes } from "./watchModuleRoutes.ts";

export interface BootHostInput {
  /** The platform API with the session of the page. */
  readonly fetch: PlatformFetch;
  /** The Module Federation runtime the modules load with. */
  readonly federation: FederationRuntime;
  /** `navigator.language`, for a user without a `locale`. */
  readonly browserLanguage: string;
  /** Browser history by default; stories pass a memory history. */
  readonly history?: RouterHistory;
  /** How long a module may take to arrive; 10 s by default. */
  readonly moduleTimeoutMs?: number;
}

/** Everything `HostConsole` renders: the state, the router and the clients of the page. */
export interface BootedHost {
  readonly access: HostAccess;
  /** The modules the platform listed, as the access check compares them. */
  readonly moduleList: readonly HostModule[];
  /** The modules of the page and the registry of their plugins. */
  readonly modules: ModuleHost;
  /** The address the page was opened at: it waits only for its own module. */
  readonly openedAt: string;
  /** The texts in the language the page started with; `HostConsole` follows `preferences`. */
  readonly i18n: HostI18n;
  /** The language and theme the user chose, which change while the page is open. */
  readonly preferences: IHostPreferencesStore;
  readonly fetch: PlatformFetch;
  readonly events: PlatformEventStream;
  /** The event bus, language and theme every module of the page shares. */
  readonly runtime: IPlatformRuntime;
  readonly queryClient: QueryClient;
  readonly router: ReturnType<typeof createHostRouter>["router"];
  /** The client of the hooks of `@fundusstack/platform-sdk/react` in the host's own pages. */
  readonly platformClient: PlatformClient;
}

/** What a plugin's place shows while it loads and after it failed. */
const FALLBACKS: IPluginFallbacks = { Loading: PluginLoading, Failed: PluginFailed };

/**
 * Reads the session and the modules of the tenant, starts loading every
 * module and creates the router; it does not wait for the modules, which
 * add their pages and plugins as they arrive (`HostConsole` shows a loading
 * screen meanwhile). Throws the `FundusError` of `fetch` when the platform
 * cannot be read (`unauthenticated` without a session). Stories boot the
 * same way against MSW, with a memory history and a fake federation.
 */
export async function bootHost(input: BootHostInput): Promise<BootedHost> {
  const { fetch, history } = input;
  const [initial, account, moduleList] = await Promise.all([
    readSession(fetch, input.browserLanguage),
    readAccountPreferences(fetch),
    readModules(fetch),
  ]);
  const { events, runtime, preferences } = startRuntime(initial, account);
  const queryClient = new QueryClient();
  const { router } = createHostRouter({ queryClient, ...(history === undefined ? {} : { history }) });
  const session = { ...initial, language: preferences.get().language };
  const { access, modules } = startModules({ input, session, moduleList, runtime, router });
  return {
    access,
    moduleList,
    modules,
    openedAt: router.latestLocation.pathname,
    i18n: createHostI18n(preferences.get().language),
    preferences,
    fetch,
    events,
    runtime,
    queryClient,
    router,
    platformClient: createPlatformClient({ platformUrl: location.origin, transport: moduleFetch(fetch) }),
  };
}

/** What `startModules` needs: the input of the boot and what it read and created. */
interface StartModulesArgs {
  /** The input of `bootHost`. */
  readonly input: BootHostInput;
  /** The session the page starts with. */
  readonly session: HostSession;
  /** The modules of the tenant. */
  readonly moduleList: readonly HostModule[];
  /** The runtime every module shares. */
  readonly runtime: IPlatformRuntime;
  /** The router of the console. */
  readonly router: BootedHost["router"];
}

/**
 * Starts loading every module and mounts their pages as they arrive; other
 * permissions reach the registry of plugins and the pages of the modules.
 */
function startModules(args: StartModulesArgs): Pick<BootedHost, "access" | "modules"> {
  const { input, router } = args;
  const change = createChangeQueue();
  const access = createAccess(args.session, (session) => {
    const { principal, tenant, permissions } = session;
    modules.registry.setContext({ principal, tenant, permissions });
    // Loaders and pages of the modules read the permissions again.
    change(() => router.invalidate());
  });
  const modules = createModuleHost({
    session: access.session(),
    modules: args.moduleList,
    federation: input.federation,
    permissions: { has: access.has },
    toast: showToast,
    bus: args.runtime.bus,
    fallbacks: FALLBACKS,
    ...(input.moduleTimeoutMs === undefined ? {} : { timeoutMs: input.moduleTimeoutMs }),
  });
  watchModuleRoutes(modules, (routes) => {
    const { refused, mounted } = mountModules(router, routes);
    change(mounted);
    for (const { slug, reason } of refused) modules.refuse(slug, reason);
  });
  return { access, modules };
}

/**
 * The event stream of the tenant, the runtime every module shares and the
 * user's choices: those saved on the account win over those of this
 * browser, and they reach every module.
 */
function startRuntime(
  initial: HostSession,
  account: Partial<IHostPreferences>,
): Pick<BootedHost, "events" | "runtime" | "preferences"> {
  const events = createEventStream({ tenantId: initial.tenant.id });
  const runtime = createPlatformRuntime({ server: events, language: initial.language, theme: "light" });
  const preferences = createHostPreferences({
    userId: initial.principal.id,
    language: initial.language,
    account,
    runtime,
  });
  return { events, runtime, preferences };
}

/** A module's toast in the host's toaster. */
function showToast({ title, description, tone }: PlatformToast): void {
  const options = description === undefined ? {} : { description };
  if (tone === "success") toast(title, { ...options, variant: "success" });
  else if (tone === "danger") toast(title, { ...options, variant: "error" });
  else if (tone === "warning") toast(title, { ...options, variant: "warning" });
  else if (tone === "info") toast(title, { ...options, variant: "info" });
  else toast(title, options);
}
