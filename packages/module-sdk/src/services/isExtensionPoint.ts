import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import { checkExtensionPoint } from "./checkExtensionPoint.ts";

/**
 * Whether `value` is a valid extension point of this instance of the SDK.
 * @param value Anything.
 * @returns `true` for a `defineExtensionPoint` result with valid fields.
 */
export function isExtensionPoint(value: unknown): value is IExtensionPoint {
  return checkExtensionPoint(value) === undefined;
}
