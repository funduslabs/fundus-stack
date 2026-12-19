import { awaitToken } from "./awaitToken.ts";
import type { AzureKeyVaultProviderContext } from "./interfaces/AzureKeyVaultProviderContext.ts";
import type { HttpResponse } from "./interfaces/HttpResponse.ts";
import { sendHttpRequest } from "./sendHttpRequest.ts";

/** Sends a GET with the current token; on `401` gets a new token once and retries.
 *
 * @param provider - The configuration and token source of the provider.
 * @param url - The Key Vault URL to read.
 * @param signal - Aborts the request; absent when it cannot be cancelled.
 * @returns The HTTP status and parsed body of the last answer.
 */
export async function getFromKeyVault(
  provider: AzureKeyVaultProviderContext,
  url: string,
  signal: AbortSignal | undefined,
): Promise<HttpResponse> {
  const send = (token: string) =>
    sendHttpRequest({
      url,
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      timeout: provider.config.timeout,
      service: "Key Vault",
      signal,
    });
  const first = await awaitToken(provider.tokens, signal);
  const response = await send(first);
  if (response.status !== 401) return response;
  provider.tokens.discard(first);
  return send(await awaitToken(provider.tokens, signal));
}
