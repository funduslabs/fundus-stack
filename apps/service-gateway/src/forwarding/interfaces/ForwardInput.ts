import type { RequestFields } from "@fundusstack/server";
import type { GatewayConfig } from "../../config/interfaces/GatewayConfig.ts";

/** What `forwardRequest` sends to a service. */
export interface ForwardInput {
  /** The request as the gateway received it. */
  readonly fields: RequestFields;
  readonly durations: GatewayConfig["durations"];
  /** Base address of the service: origin and, for a product, the path it is served below. */
  readonly base: string;
  /** Path and query of the request, as the client sent them; they are not parsed again. */
  readonly path: string;
  /** Name of the service in the errors the gateway answers (`mcp-gateway cannot be reached.`). */
  readonly service: string;
  /** Headers set on the forwarded request, over the ones of the client. */
  readonly headers: Readonly<Record<string, string>>;
  /** Headers of the client that are not passed on, besides the hop-by-hop ones. */
  readonly withhold?: ReadonlySet<string>;
  /** The method to send instead of the client's (a question to the platform). */
  readonly method?: "GET";
  /** Send the request without its body (the question whether a call may go on). */
  readonly bodyless?: boolean;
}
