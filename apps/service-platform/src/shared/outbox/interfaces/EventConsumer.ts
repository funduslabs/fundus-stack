import type { EventEnvelope } from "@fundusstack/core";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";

/**
 * Reacts to every event the outbox dispatcher works off, after the commit
 * of its state change, e.g. by scheduling webhook deliveries. Must be
 * idempotent: a failed message is worked off again with every consumer.
 */
export type EventConsumer = (context: ApplicationContext, event: EventEnvelope) => Promise<void>;
