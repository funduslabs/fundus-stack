import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessRow } from "./IAccessRow.ts";

/** What the columns of an access table depend on. */
export interface IUseAccessColumnsArgs {
  /** Whether the rows are roles or permissions, whose pages their names link to. */
  readonly kind: IAccessKind;
  /** The subject; a team's assignments may reach its subteams. */
  readonly subject: IPrincipalReference;
  /** The rows, for the name in the toast after a removal. */
  readonly rows: readonly IAccessRow[];
  /** Whether the table has the remove action. */
  readonly canManage: boolean;
}
