import { randomInt } from "node:crypto";
import type { TestClient } from "./interfaces/TestClient.ts";

/**
 * Creates a client with a random address in 10.0.0.0/8 and no cookies.
 */
export function createTestClient(): TestClient {
  const address = ["10", randomInt(256), randomInt(256), randomInt(1, 255)].join(".");
  return { clientAddress: address, cookies: new Map() };
}
