import type { IRelationshipFilter, IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";
import type { IOutbox } from "@fundusstack/server-sdk/events";

/**
 * The outbox of the platform (`platform.outbox_message`): events for the
 * modules' consumers and the relationship changes for SpiceDB.
 */
export interface IPlatformOutbox extends IOutbox<IRelationshipUpdate, IRelationshipFilter> {}
