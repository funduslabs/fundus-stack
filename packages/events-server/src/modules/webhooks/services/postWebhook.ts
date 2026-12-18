import { lookup, type LookupAddress } from "node:dns";
import { request as httpRequest, type IncomingMessage, type RequestOptions } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { attempt, err, type IResult, ok } from "@fundusstack/core";
import type { WebhookRequest } from "../interfaces/WebhookRequest.ts";
import { isForbiddenAddress } from "./isForbiddenAddress.ts";

/**
 * Posts one delivery to a subscriber's endpoint and returns the HTTP
 * status of the answer. Redirects are not followed; the endpoint has
 * `timeoutMs` to answer. The address is checked when the
 * connection is made, so a host name that resolves to a forbidden address
 * (`isForbiddenAddress`) is refused even if it did not when subscribed;
 * an endpoint `configuredByOperator` is not checked. Every delivery opens
 * its own connection (no keep-alive pool), so a connection opened without
 * the check is never reused for an endpoint that needs it.
 *
 * @param input - The endpoint, headers, body, timeout and allowed addresses.
 * @returns The HTTP status of the answer, or the error when there is none
 *   (a refused address, a timeout, a failed connection).
 */
export async function postWebhook(input: WebhookRequest): Promise<IResult<number, Error>> {
  const url = new URL(input.url);
  const allowed = input.allowedPrivateAddresses;
  const checked = input.configuredByOperator !== true;
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (checked && isIP(host) !== 0 && isForbiddenAddress({ address: host, allowed })) {
    return err(new Error(`The endpoint address ${host} is not allowed.`));
  }
  const send = url.protocol === "https:" ? httpsRequest : httpRequest;
  const options: RequestOptions = {
    method: "POST",
    agent: false,
    headers: { ...input.headers, "content-length": String(Buffer.byteLength(input.body)) },
    ...(checked ? { lookup: guardedLookup(allowed) } : {}),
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

/** A DNS lookup that fails when any address of the host is forbidden. */
function guardedLookup(allowed: readonly string[]): LookupFunction {
  return (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
      if (error !== null) return callback(error, "", 0);
      const forbidden = addresses.find((entry) => isForbiddenAddress({ address: entry.address, allowed }));
      if (forbidden !== undefined) {
        return callback(new Error(`The endpoint address ${forbidden.address} is not allowed.`), "", 0);
      }
      if (options.all === true) return callback(null, addresses, 0);
      const [first] = addresses;
      if (first === undefined) return callback(new Error(`No address for ${hostname}.`), "", 0);
      return callback(null, first.address, first.family);
    });
  };
}
