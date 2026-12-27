import type { Agent } from "node:https";
import type { IRequestFields } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "../../transport/interfaces/IInternalTransport.ts";

/** What `forwardRequest` sends to a service. */
export interface IForwardRequestArgs {
  /** The request as the gateway received it. */
  readonly fields: IRequestFields;
  /** The timeouts of the gateway, among them how long a forwarded request may take. */
  readonly durations: IGatewayConfig["durations"];
  /** How the service is reached: over mutual TLS with `gateway.tls`, which refuses a plain `http:` base. */
  readonly transport: IInternalTransport;
  /** The agent of a server of a tenant, with the tenant's client certificate, instead of the transport's. */
  readonly agent?: Agent;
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
  readonly method?: "GET" | "POST";
  /** A body to send instead of the client's (a question to the platform). */
  readonly body?: string;
  /** Send the request without its body (the question whether a call may go on). */
  readonly isBodyless?: boolean;
}
