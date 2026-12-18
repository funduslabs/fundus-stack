import type { ILogger } from "@fundusstack/core";
import type { LogCaller } from "./LogCaller.ts";
import type { TraceContext } from "./TraceContext.ts";

/**
 * What is known about one request before any operation is involved: its
 * ids, logger, arrival time and client address. Created once per request
 * by `createRequestFields`.
 */
export interface RequestFields {
  /** The incoming request; its body is read by the handler. */
  readonly request: Request;
  /** The parsed request URL. */
  readonly url: URL;
  /** Id of the request, from a valid `X-Request-Id` or newly created (a UUIDv7). */
  readonly requestId: string;
  /** Trace context from `traceparent`. */
  readonly trace: TraceContext;
  /** ILogger that adds `requestId`, `traceId` and `spanId` to every line, and the caller once known. */
  readonly logger: ILogger;
  /** Adds `sub`, `tenantId` and `act` to every later entry of `logger`; called by whatever authenticates. */
  readonly identifyCaller: (caller: LogCaller) => void;
  /** ILogger of the access log of `service-gateway`, which names no caller (policy § 10.4 (1)). */
  readonly accessLogger: ILogger;
  /** When the request arrived, in milliseconds since the epoch. */
  readonly receivedAt: number;
  /** Address of the client: the socket, or `X-Forwarded-For` behind a trusted proxy. */
  readonly clientAddress: string;
}
