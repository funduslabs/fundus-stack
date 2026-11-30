import type { InferSelectModel } from "drizzle-orm";
import type { registryLicense } from "../tables/registryLicense.ts";

/**
 * A row of `registry_license`.
 */
export type License = InferSelectModel<typeof registryLicense>;
