import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "./internalError.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { SignInRealm } from "../interfaces/SignInRealm.ts";

/**
 * The realm of the request's principal: the tenant of the host for a
 * user or service account, the operator partition for an operator.
 */
export function realmOfPrincipal(context: RequestContext): IResult<SignInRealm, IRequestError> {
  const { principal, tenant } = context;
  if (principal === undefined) return err(internalError("The request has no principal."));
  if (principal.type === "operator") return ok({ kind: "operator" });
  if (tenant === undefined) return err(internalError("A tenant principal needs the tenant of the host."));
  return ok({ kind: "user", tenant });
}
