import type { InferSelectModel } from "drizzle-orm";
import type { secretsSecret } from "../tables/secretsSecret.ts";

/**
 * A secret without its value: what every operation but the reveal reads.
 */
export interface ISecret extends Omit<InferSelectModel<typeof secretsSecret>, "value" | "dataKey"> {
  /** The path of the folder it is in. */
  readonly folderPath: string;
}
