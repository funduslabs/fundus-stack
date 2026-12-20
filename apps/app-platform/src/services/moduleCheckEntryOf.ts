/**
 * The entry of a customer module for its checks on the module proxy of the
 * tenant's origin: served switched on or off, only to a user who holds
 * `platform.manage_modules`, never cached.
 *
 * @param slug The registered slug of the module.
 * @returns The path of its `mf-manifest.json` for the checks.
 */
export function moduleCheckEntryOf(slug: string): string {
  return `/_modules/_check/${encodeURIComponent(slug)}/mf-manifest.json`;
}
