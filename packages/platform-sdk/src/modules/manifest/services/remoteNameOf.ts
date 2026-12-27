import { namespaceOf } from "./namespaceOf.ts";

/**
 * The Module Federation name of a product's remote `module-<slug>`:
 * `fundus_<namespace>`, e.g. `fundus_data_catalog`.
 *
 * @param slug - The slug of the product, kebab-case.
 * @returns The name of the remote, e.g. `fundus_data_catalog`.
 */
export function remoteNameOf(slug: string): string {
  return `fundus_${namespaceOf(slug)}`;
}
