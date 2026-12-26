import { attempt, err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { ISendSecretSourceRequestArgs } from "../interfaces/ISendSecretSourceRequestArgs.ts";

const TIMEOUT_MS = 10_000;
const MEDIA_TYPE = "application/vnd.api+json";

/**
 * Sends one request to a secret source with a fresh token of the tenant. A
 * failed connection or a timeout is `secret_source_unavailable`.
 *
 * @param input - The URL, method and body, the client's configuration and on whose behalf it calls.
 * @returns The answer of the source, whatever its status.
 */
export async function sendSecretSourceRequest(
  input: ISendSecretSourceRequestArgs,
): Promise<IResult<Response, IError<"secret_source_unavailable">>> {
  const { url, body, audience, config, context } = input;
  const timeout = AbortSignal.timeout(config.timeout ?? TIMEOUT_MS);
  const response = await attempt(async () => {
    const token = await config.token({ ...context, audience });
    const send = config.fetch ?? fetch;
    return send(url, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        authorization: `Bearer ${token}`,
        accept: MEDIA_TYPE,
        ...(body === undefined ? {} : { "content-type": MEDIA_TYPE }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      redirect: "manual",
      signal: context.signal === undefined ? timeout : AbortSignal.any([context.signal, timeout]),
    });
  });
  if (response.isOk) return response;
  return err({
    code: "secret_source_unavailable",
    detail: timeout.aborted
      ? "The secret source did not answer in time."
      : "The secret source could not be reached.",
    cause: response.error,
  });
}
