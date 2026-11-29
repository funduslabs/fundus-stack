import { FundusError, idPrefix } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../interfaces/SignInRealm.ts";
import { servesOperators } from "./servesOperators.ts";
import { signInIdPrefixes } from "./signInIdPrefixes.ts";

/**
 * The realm of an existing sign-in from its id prefix, if this host serves
 * it; otherwise the sign-in is `404`.
 */
export function signInRealmOfId(context: RequestContext, signInId: string): SignInRealm {
  const prefix = idPrefix(signInId);
  if (prefix === signInIdPrefixes.operator && servesOperators(context)) return { kind: "operator" };
  if (prefix === signInIdPrefixes.user && context.tenant !== undefined) {
    return { kind: "user", tenant: context.tenant };
  }
  throw new FundusError("not_found", "The sign-in does not exist.", { status: 404 });
}
