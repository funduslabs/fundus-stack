import type { SentRequest } from "@fundusstack/testing";
import type { TestClient } from "./TestClient.ts";

/**
 * A request a client sends to a service process.
 */
export interface ClientRequestInput {
  /** Port of the service. */
  readonly port: number;
  /** The sending client; its address and cookies are added. */
  readonly client: TestClient;
  /** The request; its own `Cookie` or `X-Forwarded-For` header wins. */
  readonly request: SentRequest;
}
