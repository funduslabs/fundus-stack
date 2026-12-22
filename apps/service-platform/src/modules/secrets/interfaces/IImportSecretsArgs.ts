import type { IFolderId } from "./IFolderId.ts";

/** Input of `importSecrets`. */
export interface IImportSecretsArgs extends IFolderId {
  /** The content of the `.env` file. */
  readonly content: string;
  /** Whether secrets the folder already has get the new value. */
  readonly shouldReplace: boolean;
}
