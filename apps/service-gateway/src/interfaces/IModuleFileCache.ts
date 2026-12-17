import type { ICachedModuleFile } from "./ICachedModuleFile.ts";
import type { IModuleFileKey } from "./IModuleFileKey.ts";

/**
 * The files of modules with a content hash in their name, in Valkey and so
 * shared by the gateway's replicas, apart per tenant and module.
 */
export interface IModuleFileCache {
  /** The file cached under the key; a Valkey that does not answer is a miss. */
  readonly read: (key: IModuleFileKey) => Promise<ICachedModuleFile | undefined>;
  /** Keeps the file under the key; a Valkey that does not answer keeps nothing. */
  readonly write: (key: IModuleFileKey, file: ICachedModuleFile) => Promise<void>;
  /** Closes the connection. */
  readonly close: () => void;
}
