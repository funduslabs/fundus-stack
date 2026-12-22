import type { InferSelectModel } from "drizzle-orm";
import type { secretsFolder } from "../tables/secretsFolder.ts";

/** A folder of the secret store, as stored. */
export interface ISecretFolder extends InferSelectModel<typeof secretsFolder> {}
