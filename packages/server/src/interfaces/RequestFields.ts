import type { Logger } from "@fundusstack/core";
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
  /** Logger that adds `requestId` and `traceId` to every line. */
  readonly logger: Logger;
  /** When the request arrived, in milliseconds since the epoch. */
  readonly receivedAt: number;
  /** Address of the client: the socket, or `X-Forwarded-For` behind a trusted proxy. */
  readonly clientAddress: string;
}
