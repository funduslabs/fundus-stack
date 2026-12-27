/**
 * The namespace of a product slug: `data-catalog` is
 * `data_catalog`. It names the product's SpiceDB
 * definitions (`<namespace>/…`); permissions carry the slug (`<slug>.<name>`).
 *
 * @param slug - The slug of the product, kebab-case.
 * @returns The slug with every `-` replaced by `_`.
 */
export function namespaceOf(slug: string): string {
  return slug.replaceAll("-", "_");
}
