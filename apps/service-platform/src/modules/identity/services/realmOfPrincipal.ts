import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../interfaces/SignInRealm.ts";

/**
 * The realm of the request's principal: the tenant of the host for a
 * user or service account, the operator partition for an operator.
 */
export function realmOfPrincipal(context: RequestContext): SignInRealm {
  const { principal, tenant } = context;
  if (principal === undefined) throw new Error("The request has no principal.");
  if (principal.type === "operator") return { kind: "operator" };
  if (tenant === undefined) throw new Error("A tenant principal needs the tenant of the host.");
  return { kind: "user", tenant };
}
