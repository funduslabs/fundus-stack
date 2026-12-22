import type { IFolderId } from "./IFolderId.ts";

/** Input of `createSecretFolder`: the folder it goes into, its name and what backs it. */
export interface ICreateSecretFolderArgs extends IFolderId {
  /** The name, one segment of the path. */
  readonly name: string;
  /** The source that backs it; absent for the internal store. */
  readonly sourceId?: string | undefined;
  /** The path in the source; its root when absent. */
  readonly sourcePath?: string | undefined;
}
