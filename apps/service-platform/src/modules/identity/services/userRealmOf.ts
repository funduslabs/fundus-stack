import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The realm of the users of the request's tenant, for operations under
 * `/organization/users`.
 */
export function userRealmOf(context: RequestContext): SignInRealm {
  return { kind: "user", tenant: requestTenantOf(context) };
}
