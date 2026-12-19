import { FundusError } from "@fundusstack/core";
import type { HttpResponse } from "./interfaces/HttpResponse.ts";
import type { SendHttpRequestInput } from "./interfaces/SendHttpRequestInput.ts";

/** Characters an HTTP header value may hold here: visible ASCII and spaces inside. */
const HEADER_VALUE_PATTERN = /^[\x21-\x7e](?:[\x20-\x7e]*[\x21-\x7e])?$/;

/**
 * Sends one request to Entra ID or Key Vault with a timeout. Redirects are
 * refused, so a token or credential never goes to another host. A network
 * failure, timeout or broken body is `secret_provider_unavailable` without
 * the transport error, whose text could quote a header; a caller's abort
 * is passed on as it is.
 *
 * @param input - The URL, HTTP method, headers, optional body and the timeout in milliseconds, with an optional abort signal.
 * @returns The HTTP status and the parsed JSON body, which is `undefined` when empty or not JSON.
 */
export async function sendHttpRequest(input: SendHttpRequestInput): Promise<HttpResponse> {
  const headers = headersOf(input);
  const timeout = AbortSignal.timeout(input.timeout);
  try {
    const response = await fetch(input.url, {
      method: input.method,
      headers,
      ...(input.form === undefined ? {} : { body: new URLSearchParams(input.form).toString() }),
      redirect: "error",
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
    const text = await response.text();
    return { status: response.status, body: text === "" ? undefined : parseJson(text) };
  } catch {
    if (input.signal?.aborted === true) throw input.signal.reason;
    throw new FundusError("secret_provider_unavailable", `${input.service} could not be reached.`, {
      status: 503,
      details: { service: input.service, timedOut: timeout.aborted },
    });
  }
}

/** The request headers: JSON accepted, the input's own headers checked, a form's content type. */
function headersOf(input: SendHttpRequestInput): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  for (const [name, value] of Object.entries(input.headers ?? {})) {
    if (!HEADER_VALUE_PATTERN.test(value)) {
      throw new FundusError(
        "invalid_config",
        `The ${name} header for ${input.service} holds characters a header cannot carry.`,
      );
    }
    headers[name] = value;
  }
  if (input.form !== undefined) headers["Content-Type"] = "application/x-www-form-urlencoded";
  return headers;
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
