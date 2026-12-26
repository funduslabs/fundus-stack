import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkOAuthUrl } from "./checkOAuthUrl.ts";
import { clientAuthenticationOf } from "./clientAuthenticationOf.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IRequestTokensArgs } from "../interfaces/IRequestTokensArgs.ts";
import type { ITokenResponse } from "../interfaces/ITokenResponse.ts";
import { sendOAuthRequest } from "./sendOAuthRequest.ts";
import { tokenErrorOf } from "../errors/tokenErrorOf.ts";
import { tokenResponseSchema } from "../schemas/tokenResponseSchema.ts";

/**
 * One token endpoint request with client authentication and the target's
 * resource indicator (RFC 8707). Only `Bearer` tokens are accepted.
 *
 * @param context - The client's configuration.
 * @param input - The target, the client, the tenant and the grant type parameters to send.
 * @returns The token response, or the error of the request or of an unusable answer.
 */
export async function requestTokens(
  context: IOAuthContext,
  input: IRequestTokensArgs,
): Promise<IResult<ITokenResponse, IError>> {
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
