import { err, type IError, type IResult, ok } from "@fundusstack/core";

/** Slug of a module: kebab-case, `x-<name>` for a customer module. */
const SLUG_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

/** Reserved for the platform as slug, namespace and event prefix. */
const PLATFORM_SLUG = "platform";

/**
 * A module slug, checked: kebab-case and not the platform's; `invalid_config` otherwise.
 *
 * @param slug - The slug to check, e.g. `mcp-gateway`.
 * @returns The slug unchanged, or `invalid_config` when it is not kebab-case or is the reserved `platform`.
 */
export function checkModuleSlug(slug: string): IResult<string, IError<"invalid_config">> {
  if (!SLUG_PATTERN.test(slug)) {
    return err({
      code: "invalid_config",
      detail: `Invalid module slug "${slug}": expected kebab-case such as "mcp-gateway".`,
    });
  }
  if (slug === PLATFORM_SLUG) {
    return err({
      code: "invalid_config",
      detail: `The slug "${PLATFORM_SLUG}" is reserved for the platform.`,
    });
  }
  return ok(slug);
}
