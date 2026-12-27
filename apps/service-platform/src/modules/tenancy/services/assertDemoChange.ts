import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantsUpdateDocument } from "../interfaces/ITenantsUpdateDocument.ts";
import { assertFutureExpiry } from "./assertFutureExpiry.ts";

/**
 * Refuses (`409` `conflict`) to make a tenant a demo or a demo another
 * tenant, and an end date for a tenant that is no demo; a new end date that
 * is not in the future is `422`. The current values are no change.
 *
 * @param tenant - The tenant as stored.
 * @param attributes - The attributes of the update document.
 * @returns Nothing, or why the change is refused.
 */
export function assertDemoChange(
  tenant: ITenant,
  attributes: ITenantsUpdateDocument["data"]["attributes"],
): IResult<void, IRequestError> {
  const { isDemo, expiresAt } = attributes;
  if (isDemo !== undefined && isDemo !== tenant.isDemo) {
    return err({
      code: "conflict",
      detail: "Whether a tenant is a demo is set when it is created and cannot be changed.",
      source: { pointer: "/data/attributes/isDemo" },
    });
  }
  if (expiresAt === undefined) return ok(undefined);
  if (tenant.expiresAt === null) {
    return err({
      code: "conflict",
      detail: "The tenant is no demo; it has no end date.",
      source: { pointer: "/data/attributes/expiresAt" },
    });
  }
  return Date.parse(expiresAt) === tenant.expiresAt.getTime() ? ok(undefined) : assertFutureExpiry(expiresAt);
}
