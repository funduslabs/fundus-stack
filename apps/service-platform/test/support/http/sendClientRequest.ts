import { sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import { recordApiCall } from "../recordApiCall.ts";
import type { ClientRequestInput } from "../interfaces/ClientRequestInput.ts";
import { cookieHeaderOf } from "./cookieHeaderOf.ts";
import { sendHttpsRequest } from "./sendHttpsRequest.ts";
import { storeCookies } from "./storeCookies.ts";

/** Methods that change nothing; a browser needs no `Origin` for them here. */
const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Sends a request as a client: adds its address, its cookies for the
 * host and, to a write with cookies, the `Origin` a browser would send from
 * that host behind TLS; keeps the cookies of the response, and records the call for the
 * API coverage gate. With `tls`, over HTTPS (a platform with mutual TLS).
 */
export async function sendClientRequest(input: ClientRequestInput): Promise<IHttpExchange> {
  const { client } = input;
  const cookie = cookieHeaderOf(client, input.request.host);
  // A bare host name is the address of the service: tenants and operators are reached at `host:port`.
  const wireHost = input.request.host.includes(":")
    ? input.request.host
    : `${input.request.host}:${input.port}`;
  const sendsCookie = cookie !== undefined || input.request.headers?.["cookie"] !== undefined;
  const addsOrigin = sendsCookie && !SAFE_METHODS.has(input.request.method) && input.hasNoOrigin !== true;
  const request = {
    ...input.request,
    headers: {
      "x-forwarded-for": client.clientAddress,
      ...(cookie === undefined ? {} : { cookie }),
      ...(addsOrigin ? { origin: `https://${wireHost}` } : {}),
      ...input.request.headers,
    },
  };
  const response =
    input.tls === undefined
      ? await sendHttpRequest({ port: input.port, ...request, host: wireHost })
      : await sendHttpsRequest({ port: input.port, ...request, host: wireHost, tls: input.tls });
  storeCookies(client, request.host, response.cookies);
  const operation = recordApiCall({ method: request.method, path: request.path, status: response.status });
  return { request, response, ...(operation === undefined ? {} : { operation }) };
}
