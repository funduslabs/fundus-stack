import type { IBodyValidationErrorArgs, IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The error code the RFCs prescribe for a body that does not match the
 * document, where it is not `invalid_request`: an unknown `grant_type` at
 * the token endpoint is `unsupported_grant_type` (RFC 6749 §5.2); a bad
 * registration is `invalid_redirect_uri` or `invalid_client_metadata`
 * (RFC 7591 §3.2.2). `undefined` for every other case.
 *
 * @param input - The operation, the body and the validation issues found in it.
 * @returns The OAuth request error, or `undefined` to keep the default `invalid_request`.
 */
export function oauthValidationError(input: IBodyValidationErrorArgs): IRequestError | undefined {
  const message = input.issues[0]?.message ?? "The request does not match the API document.";
  if (input.operationId === "token") {
    const { body } = input;
    const grantType: unknown =
      typeof body === "object" && body !== null ? Reflect.get(body, "grant_type") : undefined;
    const isUnknownGrant =
      typeof grantType === "string" && input.issues.some((issue) => issue.path[0] === "grant_type");
    return isUnknownGrant
      ? { code: "unsupported_grant_type", detail: `The grant ${grantType} is not supported.` }
      : undefined;
  }
  if (input.operationId !== "registerClient") return undefined;
  const hasRedirectIssue = input.issues.some((issue) => issue.path[0] === "redirect_uris");
  return { code: hasRedirectIssue ? "invalid_redirect_uri" : "invalid_client_metadata", detail: message };
}
