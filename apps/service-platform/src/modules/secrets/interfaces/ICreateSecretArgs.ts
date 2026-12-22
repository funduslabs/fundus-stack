import type { IFolderId } from "./IFolderId.ts";

/** Input of `createSecret`: the folder it goes into, and the secret. */
export interface ICreateSecretArgs extends IFolderId {
  /** The name. */
  readonly name: string;
  /** The value. */
  readonly value: string;
  /** What it is for. */
  readonly description?: string | undefined;
}
