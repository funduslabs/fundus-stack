import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";
import { servesOperators } from "./servesOperators.ts";

/**
 * The realm of an existing sign-in, which the host of the request decides:
 * operators on the operator address, the users of the tenant on a tenant
 * host. On another host the sign-in is `404`.
 */
export function signInRealmOfHost(context: RequestContext): SignInRealm {
  if (servesOperators(context)) return { kind: "operator" };
  if (context.tenant !== undefined) return { kind: "user", tenant: context.tenant };
  throw new FundusError("not_found", "The sign-in does not exist.", { status: 404 });
}
