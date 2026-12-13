import { FundusError } from "@funduslabs/core";
import type { CreateModuleRoutes, DefineRoutesOptions, ModuleRoutes } from "./interfaces/ModuleRoutes.ts";
import { SUPPORTED_LANGUAGES } from "./languages.ts";

/**
 * Every `ModuleRoutes` this copy of the SDK defined. The host accepts only
 * these, so a remote that bundles its own SDK instead of the shared
 * singleton is refused.
 */
const defined = new WeakSet<object>();

/**
 * The default export of a module's `./routes` entry (ADR G-0016 §4.1):
 *
 * ```ts
 * export default defineRoutes((parentRoute) => [serversRoute(parentRoute)], {
 *   translations: { en, de: () => import("./locales/de.json") },
 * });
 * ```
 *
 * The host calls `createRoutes` once with the route it created for `/<slug>`.
 * Paths are relative to it; components load lazily. Defining the routes has
 * no side effects: nothing runs until the host calls it.
 * @deprecated Removed with FUN-210: a module default-exports `defineModule`
 * from `./module`, and its pages are plugins of `platformRoutes`.
 */
export function defineRoutes(createRoutes: CreateModuleRoutes, options: DefineRoutesOptions): ModuleRoutes {
  if (typeof createRoutes !== "function") {
    throw new FundusError("invalid_config", "defineRoutes needs a function that creates the routes.");
  }
  const translations = options?.translations;
  for (const language of SUPPORTED_LANGUAGES) {
    const source: unknown = translations?.[language];
    if (typeof source !== "function" && (typeof source !== "object" || source === null)) {
      throw new FundusError("invalid_config", `defineRoutes needs the translations in "${language}".`);
    }
  }
  const routes: ModuleRoutes = Object.freeze({
    createRoutes,
    translations: Object.freeze({ ...translations }),
  });
  defined.add(routes);
  return routes;
}

/**
 * Whether `value` is what `defineRoutes` of this (shared) SDK returned.
 * @deprecated Removed with FUN-210, together with `defineRoutes`.
 */
export function isModuleRoutes(value: unknown): value is ModuleRoutes {
  return typeof value === "object" && value !== null && defined.has(value);
}
