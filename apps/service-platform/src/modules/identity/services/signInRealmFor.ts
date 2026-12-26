import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import { servesOperators } from "./servesOperators.ts";

/**
 * The realm a new sign-in of the principal type belongs to on this host:
 * users sign in on a tenant host, operators on the operator address. Anything
 * else is `422` on `principalType`.
 *
 * @param context - The context of the request.
 * @param principalType - Who signs in.
 * @returns The realm, or the `422`.
 */
export function signInRealmFor(
  context: IRequestContext,
  principalType: "user" | "operator",
): IResult<ISignInRealm, IRequestError> {
  if (principalType === "operator" && servesOperators(context)) return ok({ kind: "operator" });
  if (principalType === "user" && context.tenant !== undefined)
    return ok({ kind: "user", tenant: context.tenant });
  return err({
    code: "validation_failed",
    detail: `principalType ${principalType} cannot sign in on this host.`,
    source: { pointer: "/data/attributes/principalType" },
  });
}
