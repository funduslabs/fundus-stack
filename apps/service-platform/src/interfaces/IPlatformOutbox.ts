import type { IRelationshipFilter, IRelationshipUpdate } from "@fundusstack/authz";
import type { IOutbox } from "@fundusstack/events-server";

/**
 * The outbox of the platform (`platform.outbox_message`): events for the
 * modules' consumers and the relationship changes for SpiceDB.
 */
export type IPlatformOutbox = IOutbox<IRelationshipUpdate, IRelationshipFilter>;
