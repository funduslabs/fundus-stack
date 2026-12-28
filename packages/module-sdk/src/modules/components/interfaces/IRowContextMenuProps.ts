import type { ReactNode } from "react";
import type { IRowAction } from "./IRowAction.ts";

/** Props of `RowContextMenu`. */
export interface IRowContextMenuProps {
  /** The actions; without any, the browser's own menu opens. */
  readonly actions: readonly IRowAction[];
  /** Called when the menu opens or closes, e.g. to keep the row highlighted. */
  readonly onOpenChange?: (isOpen: boolean) => void;
  /** The row, one element that takes a ref. */
  readonly children: ReactNode;
}
