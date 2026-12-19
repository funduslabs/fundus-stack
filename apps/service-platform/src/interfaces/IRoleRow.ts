import type { InferSelectModel } from "drizzle-orm";
import type { accessRole } from "../tables/accessRole.ts";

/**
 * A role, as stored, without its permissions.
 */
export interface IRoleRow extends InferSelectModel<typeof accessRole> {}
