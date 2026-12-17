import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";
import { servesOperators } from "./servesOperators.ts";

/**
 * The realm a new sign-in of the principal type belongs to on this host:
 * users sign in on a tenant host, operators on the operator address. Anything
 * else is `422` on `principalType`.
 */
export function signInRealmFor(context: RequestContext, principalType: "user" | "operator"): SignInRealm {
  if (principalType === "operator" && servesOperators(context)) return { kind: "operator" };
  if (principalType === "user" && context.tenant !== undefined)
    return { kind: "user", tenant: context.tenant };
  throw new FundusError("validation_failed", `principalType ${principalType} cannot sign in on this host.`, {
    status: 422,
    details: { source: { pointer: "/data/attributes/principalType" } },
  });
}
