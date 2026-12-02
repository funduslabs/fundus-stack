import { FundusError } from "@funduslabs/core";
import type { SendVaultRequestInput } from "./interfaces/SendVaultRequestInput.ts";
import type { VaultResponse } from "./interfaces/VaultResponse.ts";

/**
 * Sends one request to Vault's HTTP API with the configured namespace and
 * timeout. Redirects are refused, so the token never goes to another
 * host. A network failure or timeout is `secret_provider_unavailable`;
 * a caller's abort is passed on as it is.
 */
export async function sendVaultRequest(input: SendVaultRequestInput): Promise<VaultResponse> {
  const { config } = input;
  const headers: Record<string, string> = { "X-Vault-Request": "true" };
  if (input.token !== undefined) headers["X-Vault-Token"] = input.token;
  if (config.namespace !== undefined) headers["X-Vault-Namespace"] = config.namespace;
  if (input.body !== undefined) headers["Content-Type"] = "application/json";
  const timeout = AbortSignal.timeout(config.timeout);
  let response: Response;
  try {
    response = await fetch(`${config.address}/v1/${input.path}`, {
      method: input.method,
      headers,
      ...(input.body === undefined ? {} : { body: JSON.stringify(input.body) }),
      redirect: "error",
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
  } catch (error) {
    if (input.signal?.aborted === true) throw input.signal.reason;
    throw new FundusError("secret_provider_unavailable", "Vault could not be reached.", {
      status: 503,
      details: { timedOut: timeout.aborted },
      cause: error,
    });
  }
  const text = await response.text();
  return { status: response.status, body: text === "" ? undefined : parseJson(text) };
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
