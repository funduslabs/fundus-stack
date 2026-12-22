import type { IAssignedItem } from "@fundusstack/ui";
import type { IFolderGrant } from "./IFolderGrant.ts";

/** A right on a folder as the `AssignmentEditor` lists it. */
export interface IFolderGrantItem extends IAssignedItem {
  /** The right. */
  readonly grant: IFolderGrant;
}
