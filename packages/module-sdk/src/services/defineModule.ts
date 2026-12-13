import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IModule } from "../interfaces/IModule.ts";
import { brand } from "./brand.ts";

/**
 * Defines the module configuration, the default export of a module's
 * `./module` and the only thing the host uses of it. Everything the module
 * adds, its pages and navigation items included, is a plugin of an
 * extension point. Everything expensive is behind a `load` function, and
 * defining the module has no side effect.
 *
 * ```ts
 * export default defineModule({
 *   slug: "mcp-gateway",
 *   version: "1.4.0",
 *   platform: "^0.5", // set by the build preset once it exists (FUN-204)
 *   plugins: [definePlugin(platformRoutes, { load: () => import("./routes/moduleRoutes.ts").then((file) => file.moduleRoutes) })],
 * });
 * ```
 * @param module The slug, version, `isEnabled`, extension points, plugins and listeners.
 * @returns The frozen module configuration, which the host checks again when it loads it.
 */
export function defineModule(module: IModule): IModule {
  return brand(module, SDK_BRANDS.module);
}
