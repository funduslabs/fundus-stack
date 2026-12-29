import type { ReactNode } from "react";

/** One action of the menu of a row, in a `DataTable` or a list. */
export interface IRowAction {
  /** Identifies the action among those of the row. */
  readonly id: string;
  /** What the action does, e.g. "Rename". */
  readonly label: ReactNode;
  /** The icon before the label. */
  readonly icon?: ReactNode;
  /** `danger` for actions that delete or take away; a line sets them apart from the others. */
  readonly variant?: "default" | "danger";
  /** Shows the action without letting the user choose it. */
  readonly isDisabled?: boolean;
  /** Called when the user chose the action, once the menu is closed. */
  readonly onSelect: () => void;
}
