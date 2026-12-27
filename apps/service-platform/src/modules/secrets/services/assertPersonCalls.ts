import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";

/**
 * Whether a person makes this request, not a service: neither a service
 * account nor a service that acts for a user (`act`), which could keep the
 * value it sees (policy 08 § 8.10 (7)). SpiceDB decides whether this person
 * holds the right.
 *
 * @param context - The context of the request.
 * @returns Nothing, or `403` `person_required`.
 */
export function assertPersonCalls(context: IRequestContext): IResult<void, IRequestError> {
  const { principal } = context;
  if (principal?.type === "user" && actingServiceOf(context) === undefined) return ok(undefined);
  return err({ code: "person_required", detail: "Only a person can see the value of a secret." });
}
