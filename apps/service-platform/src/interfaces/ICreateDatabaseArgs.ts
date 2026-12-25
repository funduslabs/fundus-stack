import type { INestedConnection } from "./INestedConnection.ts";
import type { IPlatformConfig } from "./IPlatformConfig.ts";

/**
 * What `createDatabase` needs beside the configuration.
 */
export interface ICreateDatabaseArgs extends Pick<
  IPlatformConfig["database"],
  "url" | "poolSize" | "connectionWait"
> {
  /** Called for every connection that is asked for inside an open transaction. */
  readonly onNested: (nested: INestedConnection) => void;
}
