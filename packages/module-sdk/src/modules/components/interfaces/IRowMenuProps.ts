import type { IRowAction } from "./IRowAction.ts";

/** Props of `RowMenu`. */
export interface IRowMenuProps {
  /** The human-readable name of the row. */
  readonly label: string;
  /** The actions; without any, there is no button. */
  readonly actions: readonly IRowAction[];
  /** Called when the menu opens or closes, e.g. to keep the row highlighted. */
  readonly onOpenChange?: (isOpen: boolean) => void;
  /** Extra classes of the button. */
  readonly className?: string;
}
