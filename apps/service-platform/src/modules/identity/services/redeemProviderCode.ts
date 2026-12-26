import { attemptSync, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { fetchThroughWayOut } from "../../../services/fetchThroughWayOut.ts";
import type { IProviderTokens } from "../interfaces/IProviderTokens.ts";
import type { IRedeemProviderCodeArgs } from "../interfaces/IRedeemProviderCodeArgs.ts";
import { providerTokenResponseSchema } from "../schemas/providerTokenResponseSchema.ts";

/** Longest an identity provider may take. */
const TIMEOUT_MS = 5000;

/** Largest token answer read. */
const MAX_BYTES = 65_536;

/**
 * Redeems an authorization code with its PKCE verifier at the token
 * endpoint of an identity provider, through the way out of the gateway
 * (policy § 9.5 (6)). The client authenticates with `client_secret_basic`,
 * or with `client_secret_post` when the discovery document offers only
 * that. The answer must be `200` JSON with `token_type` `Bearer` (any case)
 * and an `id_token`.
 *
 * @param input - The provider, the client and the code.
 * @returns The tokens, or why there are none.
 */
export async function redeemProviderCode(
  input: IRedeemProviderCodeArgs,
): Promise<IResult<IProviderTokens, IRequestError>> {
  const form = new URLSearchParams({
    grant_type: "authorization_code",
    code: input.code,
    redirect_uri: input.redirectUri,
    code_verifier: input.codeVerifier,
  });
  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/x-www-form-urlencoded",
  };
  if (isPostOnly(input.metadata.token_endpoint_auth_methods_supported)) {
    form.set("client_id", input.clientId);
    form.set("client_secret", input.clientSecret);
  } else {
    headers["authorization"] = basicCredentialsOf(input.clientId, input.clientSecret);
  }
  const answer = await fetchThroughWayOut({
    url: input.metadata.token_endpoint,
    tenant: input.tenant,
    method: "POST",
    headers,
    body: form.toString(),
    timeoutMs: TIMEOUT_MS,
    maxBytes: MAX_BYTES,
  });
  if (!answer.isOk) return failure("The token endpoint cannot be reached.", answer.error);
  if (answer.value.status !== 200) return failure(`The token endpoint answered ${answer.value.status}.`);
  return tokensOf(answer.value.contentType, answer.value.body);
}

/** Whether the provider accepts the client secret only in the body. */
function isPostOnly(methods: readonly string[] | undefined): boolean {
  if (methods === undefined) return false;
  return methods.includes("client_secret_post") && !methods.includes("client_secret_basic");
}

/** `Authorization: Basic` of RFC 6749 § 2.3.1: both parts form-encoded first. */
function basicCredentialsOf(clientId: string, clientSecret: string): string {
  const pair = `${encodeURIComponent(clientId)}:${encodeURIComponent(clientSecret)}`;
  return `Basic ${Buffer.from(pair, "utf8").toString("base64")}`;
}

/** The tokens of a JSON answer with `token_type` `Bearer` and an `id_token`. */
function tokensOf(contentType: string, body: string): IResult<IProviderTokens, IRequestError> {
  if (!contentType.toLowerCase().startsWith("application/json"))
    return failure("The token endpoint answered no JSON.");
  const json = attemptSync<unknown>(() => JSON.parse(body));
  const parsed = json.isOk ? providerTokenResponseSchema.safeParse(json.value) : undefined;
  if (parsed?.success !== true) return failure("The token endpoint answered no ID token.", parsed?.error);
  if (parsed.data.token_type.toLowerCase() !== "bearer")
    return failure("The token endpoint answered another token type.");
  const { id_token: idToken, access_token: accessToken } = parsed.data;
  return ok(accessToken === undefined ? { idToken } : { idToken, accessToken });
}

/** Why the code was not redeemed. */
function failure(detail: string, cause?: unknown): IResult<never, IRequestError> {
  return err({ code: "upstream_http_error", detail, cause });
}
