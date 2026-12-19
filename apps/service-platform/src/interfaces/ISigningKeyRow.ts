import type { InferSelectModel } from "drizzle-orm";
import type { signingKey } from "../tables/signingKey.ts";

/**
 * A row of `signing_key`.
 */
export interface ISigningKeyRow extends InferSelectModel<typeof signingKey> {}
