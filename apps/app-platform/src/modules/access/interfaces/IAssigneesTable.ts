import type { IAssignee } from "@fundusstack/platform-sdk";
import type { IDataTableProps } from "@fundusstack/module-sdk/components";

/** What the assignees table shows of its rows. */
export type IAssigneesTable = Pick<
  IDataTableProps<IAssignee>,
  "rows" | "columns" | "getRowLabel" | "getRowActions"
>;
