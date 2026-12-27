/** A slug: lowercase words separated by hyphens, `x-<name>` for a customer module. */
const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/**
 * The Module Federation name of a module: `fundus_` and its slug with `-`
 * replaced by `_` (`fundus_data_catalog`, `fundus_x_invoices`).
 * @param slug The slug of the module.
 * @returns The remote name.
 */
export function remoteNameOf(slug: string): string {
  if (!SLUG.test(slug)) {
    throw new Error(
      `Invalid module slug "${slug}": expected kebab-case such as "data-catalog" or "x-invoices".`,
    );
  }
  if (slug === "platform") throw new Error(`The slug "platform" is reserved for the host.`);
  return `fundus_${slug.replaceAll("-", "_")}`;
}
