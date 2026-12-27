import { sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import type { CredentialRequestInput } from "./interfaces/CredentialRequestInput.ts";

/**
 * Requests a product credential of the sample product for a tenant from
 * the fake platform's token endpoint and returns the access token.
 */
export async function requestProductCredential(input: CredentialRequestInput): Promise<string> {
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
      grant_type: "client_credentials",
      resource: `urn:fundus:tenant:${input.tenantId}`,
    }).toString(),
  });
  const token = (response.json as { readonly access_token?: unknown } | undefined)?.access_token;
  if (typeof token !== "string") throw new Error(`No credential: ${response.status} ${response.text}`);
  return token;
}
