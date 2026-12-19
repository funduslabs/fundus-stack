import { FundusError } from "@fundusstack/core";
import type { SendVaultRequestInput } from "./interfaces/SendVaultRequestInput.ts";
import type { VaultResponse } from "./interfaces/VaultResponse.ts";

/** Characters an HTTP header value may hold here: visible ASCII. */
const HEADER_VALUE_PATTERN = /^[\x21-\x7e]+$/;

/**
 * Sends one request to Vault's HTTP API with the configured namespace and
 * timeout. Redirects are refused, so the token never goes to another
 * host. A network failure, timeout or broken body is
 * `secret_provider_unavailable` without the transport error, whose text
 * could quote a header; a caller's abort is passed on as it is.
 *
 * @param input - The configuration, HTTP method, path, optional token and JSON body, and an optional abort signal.
 * @returns The HTTP status and the parsed JSON body, which is `undefined` when empty or not JSON.
 */
export async function sendVaultRequest(input: SendVaultRequestInput): Promise<VaultResponse> {
  const { config } = input;
  const headers: Record<string, string> = { "X-Vault-Request": "true" };
  if (input.token !== undefined) headers["X-Vault-Token"] = headerValue(input.token, "token");
  if (config.namespace !== undefined)
    headers["X-Vault-Namespace"] = headerValue(config.namespace, "namespace");
  if (input.body !== undefined) headers["Content-Type"] = "application/json";
  const timeout = AbortSignal.timeout(config.timeout);
  try {
    const response = await fetch(`${config.address}/v1/${input.path}`, {
      method: input.method,
      headers,
      ...(input.body === undefined ? {} : { body: JSON.stringify(input.body) }),
      redirect: "error",
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
    const text = await response.text();
    return { status: response.status, body: text === "" ? undefined : parseJson(text) };
  } catch {
    if (input.signal?.aborted === true) throw input.signal.reason;
    throw new FundusError("secret_provider_unavailable", "Vault could not be reached.", {
      status: 503,
      details: { timedOut: timeout.aborted },
    });
  }
}

/** The value checked for header use; a bad one is named, never repeated. */
function headerValue(value: string, name: string): string {
  if (HEADER_VALUE_PATTERN.test(value)) return value;
  throw new FundusError("invalid_config", `The Vault ${name} holds characters a header cannot carry.`);
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
