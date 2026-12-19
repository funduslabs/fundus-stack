import type { InferSelectModel } from "drizzle-orm";
import type { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * A local module of a tenant, as stored.
 */
export interface ILocalModule extends InferSelectModel<typeof registryLocalModule> {}
