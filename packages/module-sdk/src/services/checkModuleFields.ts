import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import { checkEvent } from "./checkEvent.ts";
import { checkExtensionPoint } from "./checkExtensionPoint.ts";
import { checkPlugin } from "./checkPlugin.ts";
import { fieldOf } from "./fieldOf.ts";
import { hasBrand } from "./hasBrand.ts";

/** A slug: lowercase words separated by hyphens; `platform` is the host's. */
const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** A semantic version. */
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/u;

/**
 * Why the export of a module is not a module configuration of this instance
 * of the SDK with valid fields.
 * @param value The default export of the module's `./module`.
 * @returns The reason, or `undefined` for a valid configuration.
 */
export function checkModuleFields(value: unknown): string | undefined {
  if (!hasBrand(value, SDK_BRANDS.module))
    return "the export is not a defineModule result of the shared module SDK";
  return (
    checkIdentity(value) ??
    checkOptions(value) ??
    checkList(fieldOf(value, "extensionPoints"), "extensionPoints", checkExtensionPoint) ??
    checkList(fieldOf(value, "plugins"), "plugins", checkPlugin) ??
    checkList(fieldOf(value, "listeners"), "listeners", checkListener)
  );
}

/** Why the slug, version or platform range of a module is not valid. */
function checkIdentity(value: object): string | undefined {
  const slug = fieldOf(value, "slug");
  if (typeof slug !== "string" || !SLUG.test(slug) || slug === "platform") return "the slug is not valid";
  const version = fieldOf(value, "version");
  if (typeof version !== "string" || !SEMVER.test(version)) return "the version is not a semantic version";
  if (typeof fieldOf(value, "platform") !== "string") return "the module has no platform range";
  return undefined;
}

/** Why `isEnabled` or `hasRecordingMarks` of a module is not valid. */
function checkOptions(value: object): string | undefined {
  const isEnabled = fieldOf(value, "isEnabled");
  if (isEnabled !== undefined && typeof isEnabled !== "function") return "isEnabled is not a function";
  const hasRecordingMarks = fieldOf(value, "hasRecordingMarks");
  if (hasRecordingMarks !== undefined && typeof hasRecordingMarks !== "boolean")
    return "hasRecordingMarks is not a boolean";
  return undefined;
}

/** Why `list` is neither missing nor a list of valid entries. */
function checkList(
  list: unknown,
  name: string,
  checkEntry: (entry: unknown) => string | undefined,
): string | undefined {
  if (list === undefined) return undefined;
  if (!Array.isArray(list)) return `${name} is not a list`;
  for (const entry of list) {
    const reason = checkEntry(entry);
    if (reason !== undefined) return reason;
  }
  return undefined;
}

/** Why `value` is not a listener of `on` with a valid event. */
function checkListener(value: unknown): string | undefined {
  if (!hasBrand(value, SDK_BRANDS.listener)) return "a listener is not an on result of the shared module SDK";
  if (typeof fieldOf(value, "load") !== "function") return "a listener has no load function";
  const reason = checkEvent(fieldOf(value, "event"));
  return reason === undefined ? undefined : `a listener is invalid: ${reason}`;
}
