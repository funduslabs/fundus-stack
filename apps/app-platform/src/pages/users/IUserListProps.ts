import type { IUserList } from "./IUserList.ts";

/** Props of the parts of the users page that show the list. */
export interface IUserListProps {
  /** The list as the viewer searches, filters and sorts it. */
  readonly list: IUserList;
}
