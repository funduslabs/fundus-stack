import type { InferSelectModel } from "drizzle-orm";
import type { secretsFolder } from "../tables/secretsFolder.ts";

/** A folder of the secret store, with the name of the source that backs it. */
export interface ISecretFolder extends InferSelectModel<typeof secretsFolder> {
  /** The name of the source; `null` for a folder of the internal store. */
  readonly sourceName: string | null;
}
