import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { sendHttpRequest } from "./sendHttpRequest.ts";
import type { IHttpExchange } from "../interfaces/IHttpExchange.ts";
import type { IContractRequest } from "../interfaces/IContractRequest.ts";
import { operationOf } from "./operationOf.ts";

/**
 * Sends one request of a contract step to the service, with the headers of
 * `options.requestHeaders` under its own, records it for the
 * API coverage gate when the service passed a recorder, and adds the
 * exchange, with the operation it addressed, to the scenario's exchanges.
 * Fails when the saved OpenAPI document cannot be read (`operationOf`).
 *
 * @param input - The scenario's world, the contract options, and the request's method, host, path, headers and body.
 * @returns The recorded exchange, or `invalid_config` or `not_found` when the operation cannot be found.
 */
export async function sendContractRequest(
  input: IContractRequest,
): Promise<IResult<IHttpExchange, IError<"invalid_config" | "not_found">>> {
  const { world, options } = input;
  const headers = { ...options.requestHeaders?.(), ...input.headers };
  const { port, send = sendHttpRequest } = options.service(world);
  const response = await send({
    port,
    host: input.host,
    method: input.method,
    path: input.path,
    headers,
    ...(input.body === undefined ? {} : { body: input.body }),
  });
  const recorded = options.recordApiCall?.({
    method: input.method,
    path: input.path,
    status: response.status,
  });
  const addressed = input.operation ?? recorded;
  const found = addressed === undefined ? operationOf(input) : ok(addressed);
  if (!found.isOk) return found;
  const operation = found.value;
  const exchange: IHttpExchange = {
    request: {
      method: input.method,
      host: input.host,
      path: input.path,
      headers,
      ...(input.body === undefined ? {} : { body: input.body }),
    },
    response,
    ...(operation === undefined ? {} : { operation }),
  };
  world.recordExchange(exchange);
  return ok(exchange);
}
