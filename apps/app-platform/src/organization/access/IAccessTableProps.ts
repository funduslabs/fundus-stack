import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessRows } from "./IAccessRows.ts";
import type { IAccessSectionProps } from "./IAccessSectionProps.ts";

/** Props of `AccessTable`: the roles or the permissions of a subject. */
export interface IAccessTableProps extends IAccessSectionProps {
  /** Whether the table lists roles or permissions. */
  readonly kind: IAccessKind;
  /** The rows and the state of their read. */
  readonly access: IAccessRows;
  /** Whether the user may give and take (`platform.manage_access`); the API decides. */
  readonly canManage: boolean;
}
