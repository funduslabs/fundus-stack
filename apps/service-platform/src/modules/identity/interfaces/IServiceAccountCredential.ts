import type { InferSelectModel } from "drizzle-orm";
import type { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * A client secret or public key of a service account, as stored.
 */
export interface IServiceAccountCredential extends InferSelectModel<
  typeof identityServiceAccountCredential
> {}
