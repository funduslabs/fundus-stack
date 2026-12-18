import { attempt, attemptSync, err, type IError, type IResult, ok } from "@fundusstack/core";
import { checkResolvedHost } from "./checkResolvedHost.ts";
import { fetchFromTarget } from "./fetchFromTarget.ts";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import type { OAuthRequestInput } from "../interfaces/OAuthRequestInput.ts";
import type { OAuthResponse } from "../interfaces/OAuthResponse.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/** Largest response body read, decoded: 1 MiB. */
const MAX_BODY_BYTES = 1024 * 1024;

/**
 * Sends one request to a target with the configured timeout, through the
 * way out of the gateway, or directly after checking the host's resolved
 * addresses. Redirects are refused, so credentials never follow to another host, and bodies over
 * 1 MiB are refused. A network failure, timeout, oversized or broken body is
 * `oauth_target_unavailable` without the transport error; a caller's
 * abort is passed on as it is.
 */
export async function sendOAuthRequest(
  context: OAuthContext,
  input: OAuthRequestInput,
): Promise<IResult<OAuthResponse, IError>> {
  // The gateway resolves the name itself and checks the address it connects to.
  if (context.wayOut === undefined) {
    const checked = await checkResolvedHost(context, input.url);
    if (!checked.isOk) return checked;
  }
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
  const answered = await attempt(async () => {
    const response = await fetchFromTarget(context, input.url, {
      method: input.method,
      headers,
      ...(body === undefined ? {} : { body }),
      redirect: "error",
      signal: input.signal === undefined ? timeout : AbortSignal.any([input.signal, timeout]),
    });
    if (!response.isOk) return response;
    return ok({ status: response.value.status, text: await limitedTextOf(response.value) });
  });
  const answer = answered.isOk ? answered.value : undefined;
  if (answer?.isOk === true && answer.value.text.isOk) {
    const { status, text } = answer.value;
    return ok({ status, body: text.value === "" ? undefined : parseJson(text.value) });
  }
  if (input.signal?.aborted === true) {
    return err({
      code: "client_closed_request",
      detail: "The request was cancelled.",
      cause: input.signal.reason,
    });
  }
  if (answer?.isOk === false && answer.error.code === "oauth_url_forbidden") return answer;
  return err({
    code: "oauth_target_unavailable",
    detail: "The target could not be reached.",
    cause: { url: safeUrlOf(input.url.href), timedOut: timeout.aborted },
  });
}

/** The body as text; throws, cancelling the body, once it exceeds `MAX_BODY_BYTES`. */
async function limitedTextOf(response: Response): Promise<IResult<string, Error>> {
  if (response.body === null) return ok("");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return err(new Error("The response body is too large."));
    }
    chunks.push(value);
  }
  return ok(Buffer.concat(chunks).toString("utf8"));
}

/** The parsed JSON, or `undefined` when the text is not JSON. */
function parseJson(text: string): unknown {
  const parsed = attemptSync((): unknown => JSON.parse(text));
  return parsed.isOk ? parsed.value : undefined;
}
