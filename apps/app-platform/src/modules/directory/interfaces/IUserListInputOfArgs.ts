import type { IDataTableSort } from "@fundusstack/module-sdk/components";
import type { IUserStatus } from "./IUserStatus.ts";

/** What `userListInputOf` builds the read of the users from. */
export interface IUserListInputOfArgs {
  /** The search, trimmed; shorter than two characters it does not filter. */
  readonly search: string;
  /** The statuses shown; none for every status. */
  readonly statuses: readonly IUserStatus[];
  /** The order, or `null` for the platform's own. */
  readonly sort: IDataTableSort | null;
}
