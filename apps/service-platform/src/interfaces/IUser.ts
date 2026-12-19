import type { InferSelectModel } from "drizzle-orm";
import type { directoryUser } from "../tables/directoryUser.ts";

/**
 * A user of a tenant, as stored.
 */
export interface IUser extends InferSelectModel<typeof directoryUser> {}
