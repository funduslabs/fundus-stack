import type { InferSelectModel } from "drizzle-orm";
import type { directoryInvitation } from "../tables/directoryInvitation.ts";

/**
 * An invitation to a tenant, as stored.
 */
export interface IInvitation extends InferSelectModel<typeof directoryInvitation> {}
