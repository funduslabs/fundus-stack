import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import { brand } from "./brand.ts";

/**
 * Defines an extension point: a documented place where the host or a module
 * accepts plugins. The owner lists it in the `extensionPoints` of its module
 * and publishes it in its contracts package; the host offers its own in this
 * package.
 *
 * ```ts
 * export const serverTabs = defineExtensionPoint({
 *   id: "mcp-gateway.server.tabs",
 *   version: 1,
 *   kind: "component",
 *   isMultiple: true,
 *   description: "Tabs on the page of an MCP server.",
 *   meta: z.object({ label: localizedText }),
 *   props: type<{ serverId: string }>(),
 * });
 * ```
 * @param definition The extension point; `meta` is a schema of any Standard Schema library.
 * @returns The frozen extension point, which types `definePlugin` and `usePlugin`.
 */
export function defineExtensionPoint<const TPoint extends IExtensionPoint>(definition: TPoint): TPoint {
  return brand(definition, SDK_BRANDS.extensionPoint);
}
