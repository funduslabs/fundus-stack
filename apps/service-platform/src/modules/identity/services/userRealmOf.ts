import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The realm of the users of the request's tenant, for operations under
 * `/organization/users`.
 */
export function userRealmOf(context: RequestContext): SignInRealm {
  return { kind: "user", tenant: orThrowHttpError(requestTenantOf(context)) };
}
