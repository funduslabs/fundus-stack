/**
 * @file The outbox writer: what a service calls inside
 * `withTenantTransaction` to emit the event of a state change, to queue its
 * SpiceDB relationship changes (ADR G-0011 §7.4.10, §8.2), and
 * after the commit to apply the queued relationships at once. Also the
 * types of the consumers modules give the dispatcher.
 */
export { applyQueuedRelationships } from "./applyQueuedRelationships.ts";
export { emitEvent } from "./emitEvent.ts";
export { hasOpenRelationships } from "./hasOpenRelationships.ts";
export { hasPendingMessages } from "./hasPendingMessages.ts";
export { isOperatorEvent } from "./isOperatorEvent.ts";
export { enqueueEvent } from "./enqueueEvent.ts";
export { enqueueRelationshipDelete } from "./enqueueRelationshipDelete.ts";
export { enqueueRelationshipWrite } from "./enqueueRelationshipWrite.ts";
export { platformSlug } from "./platformSlug.ts";
export { reserveQueuedRelationships } from "./reserveQueuedRelationships.ts";
export { serviceOfEventType } from "./serviceOfEventType.ts";
export { withoutTraceContext } from "./withoutTraceContext.ts";
export type { EmitEventInput } from "./interfaces/EmitEventInput.ts";
export type { EventConsumer } from "./interfaces/EventConsumer.ts";
export type { OutboxConsumers } from "./interfaces/OutboxConsumers.ts";
