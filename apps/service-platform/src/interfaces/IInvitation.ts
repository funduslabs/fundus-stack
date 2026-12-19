import type { directoryInvitation } from "../tables/directoryInvitation.ts";

/**
 * An invitation to a tenant, as stored.
 */
export type IInvitation = typeof directoryInvitation.$inferSelect;
