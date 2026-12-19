import type { InferSelectModel } from "drizzle-orm";
import type { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * A row of `events_received_event`.
 */
export interface IReceivedEvent extends InferSelectModel<typeof eventsReceivedEvent> {}
