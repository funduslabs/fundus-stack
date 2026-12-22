import type { IFolderGrantItem } from "./IFolderGrantItem.ts";

/** Takes rights on a folder away. */
export interface IGrantRemoval {
  /** Whether a right is being taken away. */
  readonly isRemoving: boolean;
  /** Takes a right away and says how it went. */
  readonly remove: (item: IFolderGrantItem) => void;
}
