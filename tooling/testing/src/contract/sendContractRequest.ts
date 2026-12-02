import { sendHttpRequest } from "../http/sendHttpRequest.ts";
import type { HttpExchange } from "../interfaces/HttpExchange.ts";
import type { ContractRequestInput } from "./interfaces/ContractRequestInput.ts";
import { operationOf } from "./operationOf.ts";

/**
 * Sends one request of a contract step to the service, records it for the
 * API coverage gate when the service passed a recorder, and adds the
 * exchange, with the operation it addressed, to the scenario's exchanges.
 */
export async function sendContractRequest(input: ContractRequestInput): Promise<HttpExchange> {
  const { world, options } = input;
  const headers = input.headers ?? {};
  const response = await sendHttpRequest({
    port: options.service(world).port,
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
  const operation = input.operation ?? recorded ?? operationOf(input);
  const exchange: HttpExchange = {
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
  world.exchanges.push(exchange);
  return exchange;
}
