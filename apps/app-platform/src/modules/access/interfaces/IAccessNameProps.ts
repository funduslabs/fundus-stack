import type { IAccessKind } from "./IAccessKind.ts";
import type { IAccessRow } from "./IAccessRow.ts";

/** Props of `AccessName`. */
export interface IAccessNameProps {
  /** Whether the row is a role or a permission, whose page the name links to. */
  readonly kind: IAccessKind;
  /** The row. */
  readonly row: IAccessRow;
}
