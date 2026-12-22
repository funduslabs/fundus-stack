import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { IFolderId } from "./IFolderId.ts";
import type { ISecretRight } from "./ISecretRight.ts";
import type { ISubjectKey } from "./ISubjectKey.ts";

/** Input of `createSecretFolderGrant`. */
export interface ICreateSecretFolderGrantArgs extends IFolderId {
  /** The right to give. */
  readonly right: ISecretRight;
  /** Who gets it. */
  readonly subject: ISubjectKey;
  /** For a team: whether members of its subteams get the right too. */
  readonly shouldIncludeSubteams: boolean;
  /** The directory, which knows the users and teams. */
  readonly directory: IDirectoryOperations;
}
