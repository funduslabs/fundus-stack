import { attempt, err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { signWebhook } from "../../webhooks/services/signWebhook.ts";
import type { ISendMailServiceRequestArgs } from "../interfaces/ISendMailServiceRequestArgs.ts";

const MEDIA_TYPE = "application/vnd.api+json";

/**
 * Sends one request to the mail service, signed as Standard Webhooks with a
 * fresh timestamp, without following redirects. A failed connection or a
 * timeout is `mail_service_unavailable`.
 *
 * @param input - The URL, the ID of the request, the body of a `POST`, the secret, the `fetch` and the timeout.
 * @returns The answer of the mail service, whatever its status.
 */
export async function sendMailServiceRequest(
  input: ISendMailServiceRequestArgs,
): Promise<IResult<Response, IError<"mail_service_unavailable">>> {
  const { url, secret, id, body } = input;
  const timestamp = Math.floor(Date.now() / 1000);
  const timeout = AbortSignal.timeout(input.timeout);
  const response = await attempt(() =>
    input.fetch(url, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        accept: MEDIA_TYPE,
        ...(body === undefined ? {} : { "content-type": MEDIA_TYPE }),
        "webhook-id": id,
        "webhook-timestamp": String(timestamp),
        "webhook-signature": signWebhook({ secret, id, timestamp, body: body ?? "" }),
      },
      ...(body === undefined ? {} : { body }),
      redirect: "manual",
      signal: timeout,
    }),
  );
  if (response.isOk) return response;
  return err({
    code: "mail_service_unavailable",
    detail: timeout.aborted
      ? "The mail service did not answer in time."
      : "The mail service could not be reached.",
    cause: response.error,
  });
}
