import type { IDataTableColumn } from "@fundusstack/module-sdk/components";
import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessRow } from "./IAccessRow.ts";
import type { IAccessRows } from "./IAccessRows.ts";

/** Props of `AccessList`. */
export interface IAccessListProps {
  /** Whether the rows are roles or permissions. */
  readonly kind: IAccessKind;
  /** The subject's name, for the empty state. */
  readonly subjectName: string;
  /** The rows and the state of their read. */
  readonly access: IAccessRows;
  /** The columns of the table. */
  readonly columns: readonly IDataTableColumn<IAccessRow>[];
}
