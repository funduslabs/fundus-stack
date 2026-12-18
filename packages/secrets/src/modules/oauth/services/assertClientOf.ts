import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { IOAuthClientCredentials } from "../interfaces/IOAuthClientCredentials.ts";
import type { IOAuthTarget } from "../interfaces/IOAuthTarget.ts";

/**
 * Refuses a client used with a target of another issuer, before its
 * secret is resolved or sent: a target whose metadata changed must not
 * receive another server's client secret.
 */
export function assertClientOf(
  target: IOAuthTarget,
  client: IOAuthClientCredentials,
): IResult<void, IError<"oauth_client_invalid">> {
  if (client.issuer === target.issuer) return ok(undefined);
  return err({
    code: "oauth_client_invalid",
    detail: "The OAuth client is registered at another issuer.",
    cause: { issuer: target.issuer },
  });
}
