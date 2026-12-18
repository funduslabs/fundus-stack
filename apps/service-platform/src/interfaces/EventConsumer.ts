import type { EventEnvelope, IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "./ApplicationContext.ts";

/**
 * Reacts to every event the outbox dispatcher works off, after the commit
 * of its state change, e.g. by scheduling webhook deliveries. Must be
 * idempotent: a failed message (a rejection or `err(…)`) is worked off again with every consumer.
 * The consumers that still reject return nothing until they return results (FUN-268).
 */
export type EventConsumer = (
  context: ApplicationContext,
  event: EventEnvelope,
) => Promise<IResult<void, RequestError> | void>;
