import type { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * A direct assignment of a role or permission to a subject, as stored.
 */
export type IAssignment = typeof accessAssignment.$inferSelect;
