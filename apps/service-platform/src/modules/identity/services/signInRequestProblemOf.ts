import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignInRequestAttributes } from "../interfaces/ISignInRequestAttributes.ts";

/** The attributes only `sso` takes. */
const SSO_ATTRIBUTES = ["identityProviderId", "returnTo"] as const;

/**
 * What is wrong with the attributes of a new sign-in for its method: like
 * a document that does not match its schema (`400` `invalid_request` on
 * the attribute), `email_code` needs `email`, `sso` needs
 * `identityProviderId`, and neither takes the attributes of the other;
 * `sso` is for users only (`422` on `principalType`).
 *
 * @param attributes - The validated attributes.
 * @returns The `400` or `422`, or `undefined` when they fit.
 */
export function signInRequestProblemOf(attributes: ISignInRequestAttributes): IRequestError | undefined {
  const method = attributes.method ?? "email_code";
  const required = method === "sso" ? "identityProviderId" : "email";
  if (attributes[required] === undefined)
    return problemOf("invalid_request", required, `${required} is required for ${method}.`);
  if (method === "sso" && attributes.principalType === "operator")
    return problemOf("validation_failed", "principalType", "Operators do not sign in with single sign-on.");
  const foreign =
    method === "sso"
      ? (["email"] as const).find((name) => attributes[name] !== undefined)
      : SSO_ATTRIBUTES.find((name) => attributes[name] !== undefined);
  if (foreign === undefined) return undefined;
  return problemOf("invalid_request", foreign, `${foreign} is not taken by ${method}.`);
}

/** The error of one attribute. */
function problemOf(
  code: "invalid_request" | "validation_failed",
  attribute: string,
  detail: string,
): IRequestError {
  return { code, detail, source: { pointer: `/data/attributes/${attribute}` } };
}
