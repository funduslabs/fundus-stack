import type { accessRole } from "../tables/accessRole.ts";

/**
 * A role, as stored, without its permissions.
 */
export type IRoleRow = typeof accessRole.$inferSelect;
