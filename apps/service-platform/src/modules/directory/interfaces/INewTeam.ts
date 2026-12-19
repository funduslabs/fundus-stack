import type { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * A team to insert; the tenant comes from the transaction.
 */
export type INewTeam = Omit<typeof directoryTeam.$inferInsert, "tenantId">;
