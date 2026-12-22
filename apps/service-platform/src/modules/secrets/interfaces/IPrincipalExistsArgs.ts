import type { IDirectoryOperations } from "../../../interfaces/IDirectoryOperations.ts";
import type { ISubjectKey } from "./ISubjectKey.ts";

/** Input of `principalExists`. */
export interface IPrincipalExistsArgs {
  /** The principal. */
  readonly subject: ISubjectKey;
  /** The directory, which knows the users and teams. */
  readonly directory: IDirectoryOperations;
}
