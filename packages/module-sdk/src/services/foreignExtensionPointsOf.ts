import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import { fieldOfModule } from "./fieldOfModule.ts";
import { isExtensionPoint } from "./isExtensionPoint.ts";

/**
 * The extension points of other modules that a module has plugins for:
 * neither the host's nor its own, once per id and version.
 * @param module The default export of a module's `./module`, unchecked.
 * @returns The extension points, in the order of the plugins.
 */
export function foreignExtensionPointsOf(module: unknown): readonly IExtensionPoint[] {
  const slug = fieldOfModule(module, "slug");
  const plugins = fieldOfModule(module, "plugins");
  const found = new Map<string, IExtensionPoint>();
  for (const plugin of Array.isArray(plugins) ? plugins : []) {
    const extensionPoint = fieldOfModule(plugin, "extensionPoint");
    if (!isExtensionPoint(extensionPoint)) continue;
    const { id, version } = extensionPoint;
    if (id.startsWith("platform.") || id.startsWith(`${String(slug)}.`)) continue;
    found.set(`${id}@${version}`, extensionPoint);
  }
  return [...found.values()];
}
