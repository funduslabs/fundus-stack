/**
 * The entry of a module on the module proxy of the tenant's origin. The
 * browser never loads a file from the module's own server; the files the
 * entry names are relative to it.
 *
 * @param slug The slug of the module.
 * @returns The path of its `mf-manifest.json`.
 */
export function moduleEntryOf(slug: string): string {
  return `/_modules/${encodeURIComponent(slug)}/mf-manifest.json`;
}
