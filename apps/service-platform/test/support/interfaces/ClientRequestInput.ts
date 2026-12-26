import type { ISentRequest } from "@fundusstack/testing-sdk/steps";
import type { ServiceTls } from "./ServiceTls.ts";
import type { TestClient } from "./TestClient.ts";

/**
 * A request a client sends to a service process.
 */
export interface ClientRequestInput {
  /** Port of the service. */
  readonly port: number;
  /** The sending client; its address and cookies are added. */
  readonly client: TestClient;
  /** Do not add the `Origin` header to a write with cookies. */
  readonly hasNoOrigin?: boolean;
  /** Over HTTPS with this authority and client certificate; plain HTTP without. */
  readonly tls?: ServiceTls;
  /** The request; its own `Cookie`, `Origin` or `X-Forwarded-For` header wins. */
  readonly request: ISentRequest;
}
