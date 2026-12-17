import type { directoryUser } from "../tables/directoryUser.ts";

/**
 * A user of a tenant, as stored.
 */
export type User = typeof directoryUser.$inferSelect;
