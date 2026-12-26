import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { servesOperators } from "./servesOperators.ts";

/**
 * The realm of an existing sign-in, which the host of the request decides:
 * operators on the operator address, the users of the tenant on a tenant
 * host. On another host the sign-in is `404`.
 *
 * @param context - The context of the request.
 * @returns The realm, or the `404`.
 */
export function signInRealmOfHost(context: IRequestContext): IResult<ISignInRealm, IRequestError> {
  if (servesOperators(context)) return ok({ kind: "operator" });
  if (context.tenant !== undefined) return ok({ kind: "user", tenant: context.tenant });
  return err({ code: "not_found", detail: "The sign-in does not exist." });
}
