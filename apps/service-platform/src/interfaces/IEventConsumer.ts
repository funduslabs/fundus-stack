import type { IEventEnvelope, IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "./IWorkContext.ts";

/**
 * Reacts to every event the outbox dispatcher works off, after the commit
 * of its state change, e.g. by scheduling webhook deliveries. Must be
 * idempotent: a failed message (a rejection or `err(…)`) is worked off again with every consumer.
 * The consumers that still reject return nothing until they return results (FUN-268).
 */
export interface IEventConsumer {
  (context: IWorkContext, event: IEventEnvelope): Promise<IResult<void, IRequestError> | void>;
}
