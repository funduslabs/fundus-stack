import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { platformRoutes } from "@fundusstack/module-sdk";
import type { IHostModuleRoutes } from "../interfaces/IHostModuleRoutes.ts";
import type { IHostModuleState } from "../interfaces/IHostModuleState.ts";
import type { IModuleHost } from "../interfaces/IModuleHost.ts";

/**
 * Keeps the pages of the modules in step with the modules and their
 * plugins: whenever a module arrives or fails, or a plugin of
 * `platform.routes` becomes enabled (after a change of permissions), it
 * loads the routes of every new plugin once and calls `onRoutes` with each
 * module's entry. Pages once loaded stay mounted for the life of the page;
 * the router hides the pages of a module that is no longer enabled. A ready
 * module whose first routes are still loading is `loading`; one whose
 * routes fail to load before any page of it is mounted (a file of an old
 * version is gone) is `unavailable`.
 *
 * @param moduleHost The modules of the page.
 * @param onRoutes Called with each module's entry whenever they change.
 * @returns The function that stops watching.
 */
export function watchModuleRoutes(
  moduleHost: IModuleHost,
  onRoutes: (routes: readonly IHostModuleRoutes[]) => void,
): () => void {
  const results = new Map<string, IResult<unknown, string>>();
  /** The keys of the plugins of `platform.routes` ever enabled, by module, in their order. */
  const seen = new Map<string, string[]>();
  let last = "";
  const refresh = () => {
    for (const plugin of moduleHost.registry.resolve(platformRoutes)) {
      const keys = seen.get(plugin.module.slug) ?? [];
      if (keys.includes(plugin.key) || plugin.load === undefined) continue;
      seen.set(plugin.module.slug, [...keys, plugin.key]);
      void plugin
        .load()
        .then(
          (value) => results.set(plugin.key, ok(value)),
          (error: unknown) => results.set(plugin.key, err(`its pages could not be loaded: ${String(error)}`)),
        )
        .then(refresh);
    }
    const routes = moduleHost
      .states()
      .map((state) => entryOf(state, seen.get(state.module.slug) ?? [], results));
    const fingerprint = JSON.stringify(
      routes.map(({ module, status, pages }) => [module.slug, status, pages?.length]),
    );
    // Same statuses and the same pages: the route tree stays as it is.
    if (fingerprint === last) return;
    last = fingerprint;
    onRoutes(routes);
  };
  const unsubscribeStates = moduleHost.subscribe(refresh);
  const unsubscribePlugins = moduleHost.registry.subscribe(refresh);
  refresh();
  return () => {
    unsubscribeStates();
    unsubscribePlugins();
  };
}

/** The entry of one module: its status, and once its routes have loaded its pages. */
function entryOf(
  state: IHostModuleState,
  keys: readonly string[],
  results: ReadonlyMap<string, IResult<unknown, string>>,
): IHostModuleRoutes {
  const { module, status, platform } = state;
  if (status !== "ready" || platform === undefined) {
    return { module, status: status === "ready" ? "loading" : status };
  }
  const loaded = keys.map((key) => results.get(key));
  const pages = loaded.flatMap((result) => (result?.isOk === true ? [result.value] : []));
  if (pages.length > 0) return { module, status: "ready", platform, pages };
  if (loaded.some((result) => result === undefined)) return { module, status: "loading" };
  if (loaded.length > 0) return { module, status: "unavailable" };
  return { module, status: "ready", platform, pages: [] };
}
