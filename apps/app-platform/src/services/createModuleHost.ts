import type { PlatformPermissions, PlatformToast } from "@fundusstack/module-sdk";
import {
  createPlatform,
  createPluginRegistry,
  type IEventBus,
  type IPluginFallbacks,
  type IPluginRegistry,
  SDK_VERSION,
} from "@fundusstack/module-sdk/host";
import type { FederationRuntime, HostModule, HostModuleState, HostSession } from "../interfaces/hostState.ts";
import { loadModule, MODULE_TIMEOUT_MS, moduleEntryOf, remoteNameOf } from "./loadModule.ts";

export interface CreateModuleHostInput {
  readonly session: HostSession;
  /** The modules of the tenant, in the order of the platform's list. */
  readonly modules: readonly HostModule[];
  readonly federation: FederationRuntime;
  /** The user's current permissions, which every platform object asks on each check. */
  readonly permissions: PlatformPermissions;
  readonly toast: (toast: PlatformToast) => void;
  /** The event bus of the page: listeners of the modules receive their events on it. */
  readonly bus: IEventBus;
  /** What a plugin's place shows while it loads and after it failed. */
  readonly fallbacks?: Partial<IPluginFallbacks>;
  /** How long a module may take to arrive; 10 s by default. */
  readonly timeoutMs?: number;
}

/** The modules of the page: the registry of their plugins and how far the host got with each. */
export interface ModuleHost {
  /** The registry of plugins that `usePlugin` reads; it keeps the problems of the checks. */
  readonly registry: IPluginRegistry;
  /** Every module of the tenant in the order of the list; a new array after every change. */
  readonly states: () => readonly HostModuleState[];
  /** Calls `listener` after every change of `states`; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
  /** Settles once every module has loaded or failed. */
  readonly settled: Promise<void>;
  /** Makes a ready module defective, e.g. when its pages break the route tree. */
  readonly refuse: (slug: string, reason: string) => void;
}

/**
 * Loads the configuration of every module of the tenant in parallel
 * (note "Module federation", Loading at runtime): registers each remote at
 * the module proxy, loads its `./module`, checks it in the registry of
 * plugins (`module-sdk/host`) and registers its plugins in the order of the
 * list, so the winner of a conflict does not depend on which module loads
 * faster. A module that does not arrive within the time limit or fails to
 * load is unavailable, one that fails a check defective; neither stops the
 * host or another module.
 */
export function createModuleHost(input: CreateModuleHostInput): ModuleHost {
  const { session, federation } = input;
  const registry = createPluginRegistry({
    platformVersion: SDK_VERSION,
    context: { principal: session.principal, tenant: session.tenant, permissions: session.permissions },
    bus: input.bus,
    ...(input.fallbacks === undefined ? {} : { fallbacks: input.fallbacks }),
  });
  const store = createModuleStates(input.modules);
  if (input.modules.length > 0) {
    federation.registerRemotes(
      input.modules.map(({ slug }) => ({ name: remoteNameOf(slug), entry: moduleEntryOf(slug) })),
    );
  }
  const settled = Promise.all(
    input.modules.map((module) =>
      settleModule(input, registry, module)
        .catch((error: unknown) => ({
          status: "unavailable" as const,
          reason: `${module.slug} could not start: ${String(error)}`,
        }))
        .then((next) => store.update(module.slug, next)),
    ),
  ).then(() => undefined);
  return {
    registry,
    states: store.states,
    subscribe: store.subscribe,
    settled,
    refuse: (slug, reason) => store.update(slug, { status: "defective", reason }),
  };
}

/** The states of the modules, starting as `loading`, and who is told when one changes. */
function createModuleStates(modules: readonly HostModule[]): Pick<ModuleHost, "states" | "subscribe"> & {
  readonly update: (slug: string, next: Omit<HostModuleState, "module">) => void;
} {
  let states: readonly HostModuleState[] = modules.map((module) => ({ module, status: "loading" }));
  const listeners = new Set<() => void>();
  return {
    states: () => states,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update: (slug, next) => {
      states = states.map((state) =>
        state.module.slug === slug ? { module: state.module, ...next } : state,
      );
      for (const listener of listeners) listener();
    },
  };
}

/** Loads one module and registers its plugins: what its state becomes. */
async function settleModule(
  input: CreateModuleHostInput,
  registry: IPluginRegistry,
  module: HostModule,
): Promise<Omit<HostModuleState, "module">> {
  const { session, federation } = input;
  const loaded = await loadModule(federation, module.slug, input.timeoutMs ?? MODULE_TIMEOUT_MS);
  if (!loaded.isOk) return { status: "unavailable", reason: loaded.error };
  const platform = createPlatform({
    principal: session.principal,
    tenant: session.tenant,
    module: { slug: module.slug, name: module.name, version: versionOf(loaded.value) },
    permissions: input.permissions,
    language: session.language,
    toast: input.toast,
  });
  const registered = await registry.register({ ...module, module: loaded.value, platform });
  if (!registered.isOk) return { status: "defective", reason: registered.error.reason };
  return { status: "ready", platform };
}

/** The `version` of a module configuration, for its platform object; the registry checks it. */
function versionOf(exported: unknown): string {
  if (typeof exported !== "object" || exported === null || !("version" in exported)) return "0.0.0";
  return typeof exported.version === "string" ? exported.version : "0.0.0";
}
