import type { ReactNode } from "react";

/** What an `AssignmentEditor` lists: a role or permission somebody holds, or somebody who holds a right. */
export interface IAssignedItem {
  /** Identifies the item. */
  readonly id: string;
  /** Its name, also in the label of its remove button. */
  readonly label: string;
  /** A link to its page that shows the name; the name as text by default. */
  readonly link?: ReactNode;
  /** An identifier shown below the name, e.g. the id of a permission. */
  readonly code?: string;
  /** Whether it can be taken away here; `true` by default, `false` e.g. for what is inherited. */
  readonly canRemove?: boolean;
}
