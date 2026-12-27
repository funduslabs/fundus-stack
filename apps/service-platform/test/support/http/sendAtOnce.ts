import { type IHttpExchange, readJsonPointer } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** Many requests at once, and one of somebody else meanwhile. */
interface SendAtOnceInput {
  /** How many, more than the pool of the platform has connections. */
  readonly count: number;
  /** Sends one of them. */
  readonly send: () => Promise<IHttpExchange>;
  /** Sends the request of somebody else and checks its answer. */
  readonly sendMeanwhile: () => Promise<void>;
}

/**
 * Sends many requests at once and remembers their statuses and error codes;
 * the platform must answer the request of somebody else meanwhile.
 */
export async function sendAtOnce(world: PlatformWorld, input: SendAtOnceInput): Promise<void> {
  const sent = Promise.all(Array.from({ length: input.count }, () => input.send()));
  const [exchanges] = await Promise.all([sent, input.sendMeanwhile()]);
  world.simultaneousStatuses = exchanges.map(({ response }) => response.status);
  world.simultaneousErrorCodes = exchanges.map(({ response }) =>
    readJsonPointer(response.json, "/errors/0/code"),
  );
}
