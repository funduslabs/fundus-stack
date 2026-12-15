import { FundusError } from "@fundusstack/core";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { RequestTokensInput } from "./interfaces/RequestTokensInput.ts";
import type { TokenResponse } from "./interfaces/TokenResponse.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "./tokenErrorOf.ts";
import { tokenResponseSchema } from "./tokenResponseSchema.ts";

/**
 * One token endpoint request with client authentication and the target's
 * resource indicator (RFC 8707). Only `Bearer` tokens are accepted.
 */
export async function requestTokens(
  context: OAuthContext,
  input: RequestTokensInput,
): Promise<TokenResponse> {
  const { target } = input;
  const authentication = await clientAuthenticationOf(context, input);
  const form = new URLSearchParams({ ...input.parameters, ...authentication.parameters });
  if (target.resource !== undefined) form.set("resource", target.resource);
  const response = await sendOAuthRequest(context, {
    url: checkOAuthUrl(context, target.tokenEndpoint, "token endpoint"),
    method: "POST",
    form,
    headers: authentication.headers,
    signal: input.signal,
  });
  if (response.status !== 200) throw tokenErrorOf(response, target.issuer);
  const parsed = tokenResponseSchema.safeParse(response.body);
  if (!parsed.success) {
    throw new FundusError(
      "oauth_target_rejected",
      "The target's token response is malformed or not Bearer.",
      {
        status: 502,
        details: { issuer: target.issuer },
      },
    );
  }
  return parsed.data;
}
