import type { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * A local module of a tenant, as stored.
 */
export type LocalModule = typeof registryLocalModule.$inferSelect;
