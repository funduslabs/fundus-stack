import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantsUpdateDocument } from "../interfaces/ITenantsUpdateDocument.ts";

/** Attributes of a tenant that stay with the tenant's admins (`PATCH /organization`). */
const TENANT_ADMIN_ATTRIBUTES = ["defaultLocale", "settings"] as const;

/**
 * Refuses attributes of an operator's tenant change that belong to the
 * tenant's admins (`422` with `source.pointer`): operators change `name`,
 * `status` and the end date of a demo only.
 *
 * @param attributes - The attributes of the update document.
 * @returns Nothing, or the `422` of the first refused attribute.
 */
export function assertOperatorAttributes(
  attributes: ITenantsUpdateDocument["data"]["attributes"],
): IResult<void, IRequestError> {
  const refused = TENANT_ADMIN_ATTRIBUTES.find((name) => attributes[name] !== undefined);
  if (refused === undefined) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: `${refused} is changed by the organization's admins.`,
    source: { pointer: `/data/attributes/${refused}` },
  });
}
