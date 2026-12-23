import type { IExchange } from "./interfaces/IExchange.ts";
import type { IMailWorld } from "./interfaces/IMailWorld.ts";

/**
 * Sends a request to the service of the scenario and records the exchange.
 *
 * @param world - The world of the scenario, with its service.
 * @param input - The method, the path below the URL of the service, the headers and the body.
 * @returns The exchange.
 */
export async function exchange(
  world: IMailWorld,
  input: {
    readonly method: "GET" | "POST";
    readonly path: string;
    readonly headers: Readonly<Record<string, string>>;
    readonly body?: string;
  },
): Promise<IExchange> {
  if (world.service === undefined) throw new Error("The scenario names no configuration of the service.");
  const response = await fetch(`${world.service.url}${input.path}`, {
    method: input.method,
    headers: input.headers,
    ...(input.body === undefined ? {} : { body: input.body }),
  });
  const text = await response.text();
  let body: unknown;
  try {
    body = text === "" ? undefined : JSON.parse(text);
  } catch {
    body = undefined;
  }
  const recorded = {
    request: `${input.method} ${input.path}`,
    status: response.status,
    headers: response.headers,
    body,
  };
  world.exchanges.push(recorded);
  return recorded;
}
