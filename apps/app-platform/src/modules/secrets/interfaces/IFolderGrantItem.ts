import type { IAssignedItem } from "@fundusstack/module-sdk/components";
import type { IFolderGrant } from "./IFolderGrant.ts";

/** A right on a folder as the `AssignmentEditor` lists it. */
export interface IFolderGrantItem extends IAssignedItem {
  /** The right. */
  readonly grant: IFolderGrant;
}
