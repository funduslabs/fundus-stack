import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { RequestTokensInput } from "../interfaces/RequestTokensInput.ts";
import type { TokenResponse } from "../interfaces/TokenResponse.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "../errors/tokenErrorOf.ts";
import { tokenResponseSchema } from "../schemas/tokenResponseSchema.ts";

/**
 * One token endpoint request with client authentication and the target's
 * resource indicator (RFC 8707). Only `Bearer` tokens are accepted.
 */
export async function requestTokens(
  context: OAuthContext,
  input: RequestTokensInput,
): Promise<IResult<TokenResponse, IError>> {
  const { target } = input;
  const authentication = await clientAuthenticationOf(context, input);
  if (!authentication.isOk) return authentication;
  const form = new URLSearchParams({ ...input.parameters, ...authentication.value.parameters });
  if (target.resource !== undefined) form.set("resource", target.resource);
  const url = checkOAuthUrl(context, target.tokenEndpoint, "token endpoint");
  if (!url.isOk) return url;
  const response = await sendOAuthRequest(context, {
    url: url.value,
    method: "POST",
    form,
    headers: authentication.value.headers,
    signal: input.signal,
  });
  if (!response.isOk) return response;
  if (response.value.status !== 200) return err(tokenErrorOf(response.value, target.issuer));
  const parsed = tokenResponseSchema.safeParse(response.value.body);
  if (parsed.success) return ok(parsed.data);
  return err({
    code: "oauth_target_rejected",
    detail: "The target's token response is malformed or not Bearer.",
    cause: { issuer: target.issuer },
  });
}
