import { FundusError } from "@fundusstack/core";
import type { OAuthValidationInput } from "./interfaces/OAuthValidationInput.ts";

/**
 * The error code the RFCs prescribe for a body that does not match the
 * document, where it is not `invalid_request`: an unknown `grant_type` at
 * the token endpoint is `unsupported_grant_type` (RFC 6749 §5.2); a bad
 * registration is `invalid_redirect_uri` or `invalid_client_metadata`
 * (RFC 7591 §3.2.2). `undefined` for every other case.
 */
export function oauthValidationError(input: OAuthValidationInput): FundusError | undefined {
  const message = input.issues[0]?.message ?? "The request does not match the API document.";
  if (input.operationId === "token") {
    const grantType = (input.body as Readonly<Record<string, unknown>>)["grant_type"];
    const unknownGrant =
      typeof grantType === "string" && input.issues.some((issue) => issue.path[0] === "grant_type");
    return unknownGrant
      ? new FundusError("unsupported_grant_type", `The grant ${grantType} is not supported.`, { status: 400 })
      : undefined;
  }
  if (input.operationId !== "registerClient") return undefined;
  const redirect = input.issues.some((issue) => issue.path[0] === "redirect_uris");
  return new FundusError(redirect ? "invalid_redirect_uri" : "invalid_client_metadata", message, {
    status: 400,
  });
}
