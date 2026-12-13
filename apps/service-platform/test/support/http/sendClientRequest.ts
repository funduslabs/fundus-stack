import { sendHttpRequest } from "@funduslabs/testing";
import type { HttpExchange } from "@funduslabs/testing";
import { recordApiCall } from "../../coverage/recordApiCall.ts";
import type { ClientRequestInput } from "../interfaces/ClientRequestInput.ts";
import { cookieHeaderOf } from "./cookieHeaderOf.ts";
import { storeCookies } from "./storeCookies.ts";

/**
 * Sends a request as a client: adds its address and its cookies for the
 * host, keeps the cookies of the response, and records the call for the
 * API coverage gate.
 */
export async function sendClientRequest(input: ClientRequestInput): Promise<HttpExchange> {
  const { client } = input;
  const cookie = cookieHeaderOf(client, input.request.host);
  const request = {
    ...input.request,
    headers: {
      "x-forwarded-for": client.clientAddress,
      ...(cookie === undefined ? {} : { cookie }),
      ...input.request.headers,
    },
  };
  // A bare host name is the address of the service: tenants and operators are reached at `host:port`.
  const wireHost = request.host.includes(":") ? request.host : `${request.host}:${input.port}`;
  const response = await sendHttpRequest({ port: input.port, ...request, host: wireHost });
  storeCookies(client, request.host, response.cookies);
  const operation = recordApiCall({ method: request.method, path: request.path, status: response.status });
  return { request, response, ...(operation === undefined ? {} : { operation }) };
}
