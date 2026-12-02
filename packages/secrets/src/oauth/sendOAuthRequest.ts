import { FundusError } from "@funduslabs/core";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthRequestInput } from "./interfaces/OAuthRequestInput.ts";
import type { OAuthResponse } from "./interfaces/OAuthResponse.ts";

/**
 * Sends one request to a target with the configured timeout. Redirects
 * are refused, so credentials never follow to another host. A network
 * failure, timeout or broken body is `oauth_target_unavailable` without
 * the transport error; a caller's abort is passed on as it is.
 */
export async function sendOAuthRequest(
  context: OAuthContext,
  input: OAuthRequestInput,
): Promise<OAuthResponse> {
  const headers: Record<string, string> = { Accept: "application/json", ...input.headers };
  let body: string | undefined;
  if (input.form !== undefined) {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    body = input.form.toString();
  } else if (input.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(input.json);
  }
  const timeout = AbortSignal.timeout(context.timeout);
  try {
    const response = await fetch(input.url, {
      method: input.method,
      headers,
      ...(body === undefined ? {} : { body }),
      redirect: "error",
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
    const text = await response.text();
    return { status: response.status, body: text === "" ? undefined : parseJson(text) };
  } catch {
    if (input.signal?.aborted === true) throw input.signal.reason;
    throw new FundusError("oauth_target_unavailable", "The target could not be reached.", {
      status: 503,
      details: { host: input.url.host, timedOut: timeout.aborted },
    });
  }
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
