import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ICreateTenantArgs } from "../interfaces/ICreateTenantArgs.ts";
import { assertFutureExpiry } from "./assertFutureExpiry.ts";

/**
 * Refuses (`422` with `source.pointer`) a new demo without an end date in the
 * future, and an end date for a tenant that is no demo. The check
 * `tenancy_tenant_demo_expiry` of the table holds both together as well.
 *
 * @param input - The attributes of the new tenant, of which only `isDemo` and `expiresAt` are read.
 * @returns Nothing, or the `422`.
 */
export function assertNewDemo(
  input: Pick<ICreateTenantArgs, "isDemo" | "expiresAt">,
): IResult<void, IRequestError> {
  const { isDemo = false, expiresAt } = input;
  if (isDemo && expiresAt !== undefined) return assertFutureExpiry(expiresAt);
  if (!isDemo && expiresAt === undefined) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: isDemo ? "A demo needs expiresAt." : "Only a demo has expiresAt: send it with isDemo true.",
    source: { pointer: "/data/attributes/expiresAt" },
  });
}
