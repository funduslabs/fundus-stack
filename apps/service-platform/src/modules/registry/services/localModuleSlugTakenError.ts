import { FundusError } from "@fundusstack/core";

/**
 * The `409` `local_module_slug_taken` of a slug another local module of the
 * same user has.
 */
export function localModuleSlugTakenError(): FundusError {
  return new FundusError("local_module_slug_taken", "You already have a local module with this slug.", {
    status: 409,
    details: { source: { pointer: "/data/attributes/slug" } },
  });
}
