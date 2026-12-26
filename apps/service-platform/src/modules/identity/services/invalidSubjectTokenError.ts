import type { IRequestError } from "@fundusstack/server-sdk/http";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * The one answer to every `subject_token` of a token exchange that is not
 * accepted: `400` `invalid_grant`.
 *
 * @returns The error.
 */
export function invalidSubjectTokenError(): IRequestError {
  return oauthError("invalid_grant", "The subject_token is not valid for this service.");
}
