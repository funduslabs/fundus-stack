import type { IAccessTarget } from "./IAccessTarget.ts";

/** What the user chose in the menu of a row of the roles. */
export interface IRoleRowAction {
  /** Give the role to more principals, rename it or delete it. */
  readonly kind: "assign" | "rename" | "delete";
  /** The role of the row. */
  readonly role: IAccessTarget;
}
