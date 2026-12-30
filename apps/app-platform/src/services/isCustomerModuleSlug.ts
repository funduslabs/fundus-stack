/**
 * Whether a slug belongs to a customer module; the platform registers no other module below `x-`.
 *
 * @param slug The slug of a module.
 * @returns `false` for a module of the installation.
 */
export function isCustomerModuleSlug(slug: string): boolean {
  return slug.startsWith("x-");
}
