import type { IUserVersion } from "./IUserVersion.ts";

/** What asks before a user in the list is changed. */
export interface IUserQuestions {
  /** Asks before deactivating a user. */
  readonly askToDeactivate: (user: IUserVersion) => void;
  /** Asks before deleting a user. */
  readonly askToDelete: (user: IUserVersion) => void;
}
