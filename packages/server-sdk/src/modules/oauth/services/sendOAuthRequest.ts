import { attempt, attemptSync, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { fetchFromTarget } from "./fetchFromTarget.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { ISendOAuthRequestArgs } from "../interfaces/ISendOAuthRequestArgs.ts";
import type { IOAuthResponse } from "../interfaces/IOAuthResponse.ts";
import type { IRequestContent } from "../interfaces/IRequestContent.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/** Largest response body read, decoded: 1 MiB. */
const MAX_BODY_BYTES = 1_048_576;

/**
 * Sends one request to a target with the configured timeout, through the
 * way out of the gateway, which resolves the name and checks the address it
 * connects to. Redirects are refused, so credentials never follow to another host, and bodies over
 * 1 MiB are refused. A network failure, timeout, oversized or broken body is
 * `oauth_target_unavailable` without the transport error; a caller's
 * abort is passed on as it is.
 *
 * @param context - The client's configuration with the way out and the timeout.
 * @param input - The URL, the request and the abort signal of the caller.
 * @returns The status, headers and parsed body of the answer, or `oauth_target_unavailable`.
 */
export async function sendOAuthRequest(
  context: IOAuthContext,
  input: ISendOAuthRequestArgs,
): Promise<IResult<IOAuthResponse, IError>> {
  const content = contentOf(input);
  const timeout = AbortSignal.timeout(context.timeout);
  const answered = await attempt(async () => {
    const response = await fetchFromTarget(context, input.url, {
      method: input.method,
      headers: {
        Accept: "application/json",
        ...input.headers,
        ...(content === undefined ? {} : { "Content-Type": content.type }),
      },
      ...(content === undefined ? {} : { body: content.body }),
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
  return failureOf(input, answer, timeout);
}

/** The form or JSON body of a request, if it has one. */
function contentOf(input: ISendOAuthRequestArgs): IRequestContent | undefined {
  if (input.form !== undefined) {
    return { type: "application/x-www-form-urlencoded", body: input.form.toString() };
  }
  if (input.json !== undefined) return { type: "application/json", body: JSON.stringify(input.json) };
  return undefined;
}

/**
 * The error of a request without a readable answer: the caller's abort, a
 * refused address of the way out, or `oauth_target_unavailable`.
 */
function failureOf(
  input: ISendOAuthRequestArgs,
  answer: IResult<unknown, IError> | undefined,
  timeout: AbortSignal,
): IResult<never, IError> {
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
    const { done: isDone, value } = await reader.read();
    if (isDone) break;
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
