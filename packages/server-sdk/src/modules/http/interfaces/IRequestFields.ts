import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { ILogCaller } from "./ILogCaller.ts";
import type { ITraceContext } from "./ITraceContext.ts";

/**
 * What is known about one request before any operation is involved: its
 * trace context, logger, arrival time and client address. Created once per request
 * by `createRequestFields`.
 */
export interface IRequestFields {
  /** The incoming request; its body is read by the handler. */
  readonly request: Request;
  /** The parsed request URL. */
  readonly url: URL;
  /** Trace context from `traceparent`. */
  readonly trace: ITraceContext;
  /** ILogger that adds `traceId` and `spanId` to every line, and the caller once known. */
  readonly logger: ILogger;
  /** Adds `sub`, `tenantId` and `act` to every later entry of `logger`; called by whatever authenticates. */
  readonly identifyCaller: (caller: ILogCaller) => void;
  /** ILogger of the access log of `service-gateway`, which names no caller (policy § 10.4 (1)). */
  readonly accessLogger: ILogger;
  /** When the request arrived, in milliseconds since the epoch. */
  readonly receivedAt: number;
  /** Address of the client: the socket, or `X-Forwarded-For` behind a trusted proxy. */
  readonly clientAddress: string;
}
