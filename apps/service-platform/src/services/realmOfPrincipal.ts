import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { internalError } from "./internalError.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../interfaces/ISignInRealm.ts";

/**
 * The realm of the request's principal: the tenant of the host for a
 * user or service account, the operator partition for an operator.
 *
 * @param context - The request context with the principal and the tenant.
 * @returns The realm, or `internal` without a principal or without the tenant it needs.
 */
export function realmOfPrincipal(context: IRequestContext): IResult<ISignInRealm, IRequestError> {
  const { principal, tenant } = context;
  if (principal === undefined) return err(internalError("The request has no principal."));
  if (principal.type === "operator") return ok({ kind: "operator" });
  if (tenant === undefined) return err(internalError("A tenant principal needs the tenant of the host."));
  return ok({ kind: "user", tenant });
}
