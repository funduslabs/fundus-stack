import { sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import type { ExchangeInput } from "./interfaces/ExchangeInput.ts";

/**
 * Exchanges the JWT the sample product received for a JWT of the platform
 * (token exchange, policy § 9.7 (1)) and returns the access token.
 */
export async function exchangeProductJwt(input: ExchangeInput): Promise<string> {
  const response = await sendHttpRequest({
    port: input.fakePlatform.port,
    host: new URL(input.fakePlatform.url).host,
    method: "POST",
    path: "/api/platform/v1/auth/oauth/token",
    headers: {
      authorization: `Basic ${btoa(`${input.fakePlatform.productSlug}:${input.clientSecret}`)}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: input.subjectToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
      audience: "platform",
    }).toString(),
  });
  const token = (response.json as { readonly access_token?: unknown } | undefined)?.access_token;
  if (typeof token !== "string") throw new Error(`No exchanged JWT: ${response.status} ${response.text}`);
  return token;
}
