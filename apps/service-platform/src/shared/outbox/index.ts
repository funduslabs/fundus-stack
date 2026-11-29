/**
 * @file The outbox writer: what a service calls inside
 * `withTenantTransaction` to emit the event of a state change and to queue
 * its SpiceDB relationship changes (ADR G-0011 §7.4.10, §8.2).
 */
export { emitEvent } from "./emitEvent.ts";
export { enqueueRelationshipDelete } from "./enqueueRelationshipDelete.ts";
export { enqueueRelationshipWrite } from "./enqueueRelationshipWrite.ts";
export type { EmitEventInput } from "./interfaces/EmitEventInput.ts";
