import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";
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
  context: RequestContext,
  principalType: "user" | "operator",
): IResult<SignInRealm, IRequestError> {
  if (principalType === "operator" && servesOperators(context)) return ok({ kind: "operator" });
  if (principalType === "user" && context.tenant !== undefined)
    return ok({ kind: "user", tenant: context.tenant });
  return err({
    code: "validation_failed",
    detail: `principalType ${principalType} cannot sign in on this host.`,
    source: { pointer: "/data/attributes/principalType" },
  });
}
