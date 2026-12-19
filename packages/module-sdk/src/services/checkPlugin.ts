import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import { checkExtensionPoint } from "./checkExtensionPoint.ts";
import { fieldOf } from "./fieldOf.ts";
import { hasBrand } from "./hasBrand.ts";

/**
 * Why `value` is not a valid plugin of this instance of the SDK.
 * @param value An entry of `plugins`.
 * @returns The reason, or `undefined` for a valid plugin.
 */
export function checkPlugin(value: unknown): string | undefined {
  if (!hasBrand(value, SDK_BRANDS.plugin))
    return "a plugin is not a definePlugin result of the shared module SDK";
  const extensionPoint = fieldOf(value, "extensionPoint");
  const invalidPoint = checkExtensionPoint(extensionPoint);
  if (invalidPoint !== undefined) return `a plugin is for an invalid extension point: ${invalidPoint}`;
  const point = typeof extensionPoint === "object" && extensionPoint !== null ? extensionPoint : {};
  return checkPluginFields(value, String(fieldOf(point, "id")), fieldOf(point, "kind"));
}

/** Why the order, `isEnabled` or `load` of a plugin of the extension point `id` of `kind` is not valid. */
function checkPluginFields(value: object, id: string, kind: unknown): string | undefined {
  const order = fieldOf(value, "order");
  if (typeof order !== "number" || !Number.isFinite(order)) return `a plugin of ${id} has no valid order`;
  const isEnabled = fieldOf(value, "isEnabled");
  if (isEnabled !== undefined && typeof isEnabled !== "function") {
    return `isEnabled of a plugin of ${id} is not a function`;
  }
  if (kind !== "meta" && typeof fieldOf(value, "load") !== "function") {
    return `a plugin of ${id} has no load function`;
  }
  return undefined;
}
