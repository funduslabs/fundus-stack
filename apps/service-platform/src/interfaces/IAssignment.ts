import type { InferSelectModel } from "drizzle-orm";
import type { accessAssignment } from "../tables/accessAssignment.ts";

/**
 * A direct assignment of a role or permission to a subject, as stored.
 */
export interface IAssignment extends InferSelectModel<typeof accessAssignment> {}
