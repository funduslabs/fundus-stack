import { formatExchange } from "@fundusstack/testing-sdk/steps";
import type { ClientCall } from "../interfaces/ClientCall.ts";
import { sendClientRequest } from "./sendClientRequest.ts";

/**
 * Sends a JSON request for a harness helper and returns the parsed body;
 * fails with the whole exchange when the status is not the expected one.
 */
export async function callAsClient(input: ClientCall): Promise<unknown> {
  const exchange = await sendClientRequest({
    port: input.environment.service.port,
    client: input.client,
    request: {
      method: input.method,
      host: input.host,
      path: input.path,
      headers: {
        ...(input.body === undefined
          ? {}
          : { "content-type": input.contentType ?? "application/vnd.api+json" }),
        ...input.headers,
      },
      ...(input.body === undefined ? {} : { body: JSON.stringify(input.body) }),
    },
  });
  if (exchange.response.status !== input.expectedStatus) {
    throw new Error(`Expected ${input.expectedStatus}:\n${formatExchange(exchange)}`);
  }
  return exchange.response.json;
}
