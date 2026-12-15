import { FundusError } from "@fundusstack/core";
import { checkResolvedHost } from "./checkResolvedHost.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthRequestInput } from "./interfaces/OAuthRequestInput.ts";
import type { OAuthResponse } from "./interfaces/OAuthResponse.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/** Largest response body read, decoded: 1 MiB. */
const MAX_BODY_BYTES = 1024 * 1024;

/**
 * Sends one request to a target with the configured timeout, after
 * checking the host's resolved addresses. Redirects are refused, so
 * credentials never follow to another host, and bodies over 1 MiB are
 * refused. A network failure, timeout, oversized or broken body is
 * `oauth_target_unavailable` without the transport error; a caller's
 * abort is passed on as it is.
 */
export async function sendOAuthRequest(
  context: OAuthContext,
  input: OAuthRequestInput,
): Promise<OAuthResponse> {
  await checkResolvedHost(context, input.url);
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
    const text = await limitedTextOf(response);
    return { status: response.status, body: text === "" ? undefined : parseJson(text) };
  } catch {
    if (input.signal?.aborted === true) throw input.signal.reason;
    throw new FundusError("oauth_target_unavailable", "The target could not be reached.", {
      status: 503,
      details: { url: safeUrlOf(input.url.href), timedOut: timeout.aborted },
    });
  }
}

/** The body as text; throws, cancelling the body, once it exceeds `MAX_BODY_BYTES`. */
async function limitedTextOf(response: Response): Promise<string> {
  if (response.body === null) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("The response body is too large.");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
