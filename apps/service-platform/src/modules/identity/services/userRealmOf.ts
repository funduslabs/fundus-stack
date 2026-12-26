import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The realm of the users of the request's tenant, for operations under
 * `/organization/users`.
 *
 * @param context - The context of the request.
 * @returns The realm, or `404` on a host without an organization.
 */
export function userRealmOf(context: IRequestContext): IResult<ISignInRealm, IRequestError> {
  const tenant = requestTenantOf(context);
  return tenant.isOk ? ok({ kind: "user", tenant: tenant.value }) : tenant;
}
