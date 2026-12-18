import type { IEventEnvelope } from "@fundusstack/core";

/** An outbox event the platform accepts (`POST /events`): one with object `data`. */
export interface IDeliverableEvent extends IEventEnvelope<string, Readonly<Record<string, unknown>>> {}
