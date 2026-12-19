import type { InferSelectModel } from "drizzle-orm";
import type { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * An identity provider of a tenant, as stored (the client secret encrypted).
 */
export interface IIdentityProvider extends InferSelectModel<typeof identityIdentityProvider> {}
