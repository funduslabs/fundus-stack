import { attempt, err, type IResult, ok } from "@fundusstack/core";
import { formatTraceparent, type IRequestError } from "@fundusstack/server";
import type { IServeHostPageArgs } from "../interfaces/IServeHostPageArgs.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";

/** Request headers of the browser passed on: conditional requests only. */
const CONDITIONAL_HEADERS = ["if-none-match", "if-modified-since"] as const;

/**
 * Asks `app-platform` for the path with `GET`, without the query, a cookie
 * or a credential, and without following a redirect, over the transport of
 * the installation: mutual TLS with `gateway.tls`, which refuses an `http:`
 * address.
 *
 * @param args - The request and the address of `app-platform`.
 * @returns The answer of `app-platform`, or `bad_gateway`, `gateway_timeout`
 *   or `client_closed_request`.
 */
export async function fetchHostFile(args: IServeHostPageArgs): Promise<IResult<Response, IRequestError>> {
  const { fields } = args;
  const headers = new Headers({
    "x-request-id": fields.requestId,
    traceparent: formatTraceparent(fields.trace),
    // The length of the page changes with its nonce; the bytes are passed on as they come.
    "accept-encoding": "identity",
  });
  for (const name of CONDITIONAL_HEADERS) {
    const value = fields.request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  const timeout = AbortSignal.timeout(useGatewayConfig().durations.forwardTimeout);
  const base = args.appPlatformUrl.replace(/\/+$/u, "");
  const answer = await attempt(() =>
    useInternalTransport().fetch(`${base}${args.rawPath}`, {
      // HEAD too: the page is answered with the length it has after its nonce is set.
      method: "GET",
      headers,
      redirect: "manual",
      signal: AbortSignal.any([timeout, fields.request.signal]),
    }),
  );
  if (answer.isOk) return ok(answer.value);
  if (fields.request.signal.aborted) {
    return err({ code: "client_closed_request", detail: "The client closed the request." });
  }
  return err({
    code: timeout.aborted ? "gateway_timeout" : "bad_gateway",
    detail: `app-platform ${timeout.aborted ? "did not answer in time" : "cannot be reached"}.`,
    cause: answer.error,
  });
}
