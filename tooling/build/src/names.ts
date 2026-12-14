/** Slug of a module: kebab-case, `x-<name>` for a customer module. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Reserved for the platform as slug, namespace and event prefix. */
const PLATFORM_SLUG = "platform";

/** Module Federation name of the host `app-platform`. */
export const HOST_NAME = "fundus_platform";

export function assertModuleSlug(slug: string): void {
  if (!SLUG_PATTERN.test(slug)) {
    throw new Error(`Invalid module slug "${slug}": expected kebab-case such as "mcp-gateway".`);
  }
  if (slug === PLATFORM_SLUG) {
    throw new Error(`The slug "${PLATFORM_SLUG}" is reserved for the platform.`);
  }
}
