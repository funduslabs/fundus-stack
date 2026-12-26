import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `local_module_slug_taken` of a slug another local module of the
 * same user has.
 *
 * @returns The error, pointing at the `slug` attribute.
 */
export function localModuleSlugTakenError(): IRequestError {
  return {
    code: "local_module_slug_taken",
    detail: "You already have a local module with this slug.",
    source: { pointer: "/data/attributes/slug" },
  };
}
