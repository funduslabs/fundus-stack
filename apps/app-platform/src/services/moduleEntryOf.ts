import type { IHostModule } from "../interfaces/IHostModule.ts";

/**
 * The entry of a module: on the module proxy of the tenant's origin, so the
 * browser never loads a file from the module's own server, or, for the
 * developer's local module, directly on its development server. The files
 * the entry names are relative to it.
 *
 * @param module The module.
 * @returns The address of its `mf-manifest.json`.
 */
export function moduleEntryOf(module: IHostModule): string {
  if (module.localUrl !== undefined) return new URL("mf-manifest.json", module.localUrl).href;
  return `/_modules/${encodeURIComponent(module.slug)}/mf-manifest.json`;
}
