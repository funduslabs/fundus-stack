import { type IHttpExchange, readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { equal } from "node:assert/strict";
import type { InternalCall } from "../interfaces/InternalCall.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { sendToInternalAddress } from "../http/sendToInternalAddress.ts";
import { requestDemoToken } from "./requestDemoToken.ts";

/**
 * Sends a request as the service for demos, with a fresh JWT for the
 * installation, and fails unless the answer has the status, when one is given.
 */
export async function callAsDemoService(
  world: PlatformWorld,
  call: InternalCall,
  expectedStatus?: number,
): Promise<IHttpExchange> {
  const token = await requestDemoToken(world, {});
  equal(token.response.status, 200, token.response.text);
  const authorization = `Bearer ${String(readJsonPointer(token.response.json, "/access_token"))}`;
  const exchange = await sendToInternalAddress(world, {
    ...call,
    headers: { ...call.headers, authorization },
  });
  if (expectedStatus !== undefined) equal(exchange.response.status, expectedStatus, exchange.response.text);
  return exchange;
}
