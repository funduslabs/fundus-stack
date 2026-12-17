/**
 * The `version` of a module configuration, for its platform object; the registry checks it.
 *
 * @param exported The default export of the module's `./module`.
 * @returns Its version, `0.0.0` without one.
 */
export function versionOf(exported: unknown): string {
  if (typeof exported !== "object" || exported === null || !("version" in exported)) return "0.0.0";
  return typeof exported.version === "string" ? exported.version : "0.0.0";
}
