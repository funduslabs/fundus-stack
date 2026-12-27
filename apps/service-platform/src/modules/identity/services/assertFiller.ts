import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { AUTHORIZATION_CONSISTENCY } from "../../../constants/AUTHORIZATION_CONSISTENCY.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { spiceDbFailure } from "../../../services/spiceDbFailure.ts";
import { useSpiceDb } from "../../../clients/useSpiceDb.ts";

/**
 * Refuses (`invalid_grant`) a service unless SpiceDB names its service
 * account as the `filler` of the tenant (`tenant#fill`) and the person is a
 * member of that tenant, in one bulk check with full consistency. Only
 * `POST /demo-tenants` writes that relationship, in the transaction that
 * creates the demo; `tenant` is in no product's namespace, so the
 * authorisation API writes it for nobody.
 *
 * @param input - The tenant, the person and the slug of the service.
 * @returns Nothing, `invalid_grant`, or `internal` when SpiceDB fails.
 */
export async function assertFiller(input: {
  readonly tenantId: string;
  readonly userId: string;
  readonly service: string;
}): Promise<IResult<void, IRequestError>> {
  const resource = { type: "tenant", id: input.tenantId };
  const result = await checkBulkPermissions(useSpiceDb(), {
    checks: [
      { resource, permission: "fill", subject: { type: "service_account", id: input.service } },
      { resource, permission: "member", subject: { type: "user", id: input.userId } },
    ],
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!result.isOk) return err(spiceDbFailure(result.error));
  return result.value.allowed.every((isAllowed) => isAllowed)
    ? ok(undefined)
    : err(oauthError("invalid_grant", "The service does not fill this tenant."));
}
