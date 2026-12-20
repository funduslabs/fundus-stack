import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { issueFakeToken } from "./issueFakeToken.ts";
import { sendJson } from "./sendJson.ts";
import { serviceAccountCredentialOf } from "./serviceAccountCredentialOf.ts";

/** Lifetime of the opaque access token of a service account in seconds. */
const SERVICE_ACCOUNT_TOKEN_SECONDS = 3600;

/**
 * Answers a token request of a service account created through the API,
 * which authenticates with its id and a secret (`client_secret_basic`): an
 * opaque access token for `client_credentials`, `400`
 * `unsupported_grant_type` for any other grant.
 *
 * @param input - The token request.
 * @param form - Its form.
 * @returns Whether the request came from such a service account and is answered.
 */
export function answerServiceAccountToken(input: IFakeRequest, form: URLSearchParams): boolean {
  const { state, response } = input;
  const client = serviceAccountCredentialOf(state, input.request.headers.authorization);
  if (client === undefined) return false;
  const isClientCredentials = form.get("grant_type") === "client_credentials";
  sendJson(response, {
    status: isClientCredentials ? 200 : 400,
    contentType: "application/json",
    headers: { "cache-control": "no-store" },
    body: isClientCredentials
      ? {
          access_token: issueFakeToken(state, {
            principalId: client.serviceAccountId,
            credentialId: client.credential.id,
          }),
          token_type: "Bearer",
          expires_in: SERVICE_ACCOUNT_TOKEN_SECONDS,
        }
      : {
          error: "unsupported_grant_type",
          error_description: "a service account signs in with client_credentials",
        },
  });
  return true;
}
