import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { ITraceContext } from "../../http/interfaces/ITraceContext.ts";

/**
 * One delivery of an event to an event target.
 */
export interface IEventDelivery {
  /** Id of the outbox message. */
  readonly messageId: string;
  /** Attempts including this one. */
  readonly attempts: number;
  /** The event; its `tenantId` is the message's tenant. */
  readonly event: IEventEnvelope;
  /**
   * The span that handles the message, a child of the event's
   * `traceparent`: calls the target makes inside the installation send it as
   * `traceparent` (`formatTraceparent` of `@fundusstack/server-sdk/http`).
   */
  readonly trace: ITraceContext;
}
