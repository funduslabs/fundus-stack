import { request as httpRequest, type IncomingMessage, type RequestOptions } from "node:http";
import { request as httpsRequest } from "node:https";
import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IWebhookRequest } from "../interfaces/IWebhookRequest.ts";

/**
 * Posts one delivery to a subscriber the operator configured (a service of
 * the installation in `fundus.config.yaml`) and returns the HTTP status of
 * the answer. Redirects are not followed; the endpoint has `timeoutMs` to
 * answer. Its address is not checked, so an endpoint a tenant entered must
 * never be posted here: it leaves through the way out of `service-gateway`
 * (policy § 9.5 (6), `createWayOutFetch` of `@fundusstack/server-sdk/http`). Every
 * delivery opens its own connection (no keep-alive pool).
 *
 * @param input - The endpoint, headers, body and timeout.
 * @returns The HTTP status of the answer, or the error when there is none
 *   (a timeout, a failed connection).
 */
export async function postWebhook(input: IWebhookRequest): Promise<IResult<number, Error>> {
  const url = new URL(input.url);
  const send = url.protocol === "https:" ? httpsRequest : httpRequest;
  const options: RequestOptions = {
    method: "POST",
    agent: false,
    headers: { ...input.headers, "content-length": String(Buffer.byteLength(input.body)) },
    signal: AbortSignal.timeout(input.timeoutMs),
  };
  const response = await attempt(
    () =>
      new Promise<IncomingMessage>((resolve, reject) => {
        const outgoing = send(url, options, resolve);
        outgoing.on("error", reject);
        outgoing.end(input.body);
      }),
  );
  if (!response.isOk)
    return err(response.error instanceof Error ? response.error : new Error(String(response.error)));
  response.value.resume();
  return ok(response.value.statusCode ?? 0);
}
