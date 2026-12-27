import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";

/**
 * The service account that calls for itself (policy 08 § 8.10 (7)): neither
 * a person nor a service that acts for one or for another service account.
 *
 * @param context - The context of the request.
 * @returns Its id, or `403` `forbidden`.
 */
export function callingServiceAccountOf(context: IRequestContext): IResult<string, IRequestError> {
  const { principal } = context;
  if (principal?.type === "service_account" && actingServiceOf(context) === undefined)
    return ok(principal.id);
  return err({ code: "forbidden", detail: "Only a service, for itself, resolves the secrets bound to it." });
}
