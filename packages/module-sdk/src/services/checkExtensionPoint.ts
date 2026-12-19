import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import { fieldOf } from "./fieldOf.ts";
import { hasBrand } from "./hasBrand.ts";

/** The kinds of extension points. */
const KINDS = ["component", "value", "meta"] as const;

/**
 * Why `value` is not a valid extension point of this instance of the SDK.
 * @param value An entry of `extensionPoints` or the `extensionPoint` of a plugin.
 * @returns The reason, or `undefined` for a valid extension point.
 */
export function checkExtensionPoint(value: unknown): string | undefined {
  if (!hasBrand(value, SDK_BRANDS.extensionPoint)) {
    return "an extension point is not a defineExtensionPoint result of the shared module SDK";
  }
  const id = fieldOf(value, "id");
  if (typeof id !== "string" || !/^[a-z][a-z0-9-]*(?:\.[a-zA-Z0-9-]+)+$/u.test(id)) {
    return `the extension point ${JSON.stringify(id)} has no valid id`;
  }
  return checkVersionAndKind(value, id) ?? checkMeta(value, id);
}

/** Why the version, kind or `isMultiple` of the extension point `id` is not valid. */
function checkVersionAndKind(value: object, id: string): string | undefined {
  const version = fieldOf(value, "version");
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    return `the extension point ${id} has no whole version`;
  }
  const kind = fieldOf(value, "kind");
  if (!KINDS.some((known) => known === kind) || typeof fieldOf(value, "isMultiple") !== "boolean") {
    return `the extension point ${id} has no valid kind or isMultiple`;
  }
  return undefined;
}

/** Why the meta of the extension point `id` is not a Standard Schema although it needs one. */
function checkMeta(value: object, id: string): string | undefined {
  const meta = fieldOf(value, "meta");
  const hasSchema = typeof meta === "object" && meta !== null && "~standard" in meta;
  if ((meta !== undefined || fieldOf(value, "kind") === "meta") && !hasSchema) {
    return `the meta of the extension point ${id} is not a Standard Schema`;
  }
  return undefined;
}
