import type { IAccessKind } from "./IAccessKind.ts";

/** A change of a service account's direct roles or permissions. */
export interface IServiceAccountAccessChange {
  /** Whether a role or a permission changes. */
  readonly kind: IAccessKind;
  /** Whether it is given or taken. */
  readonly action: "add" | "remove";
  /** The id of the role or permission. */
  readonly id: string;
  /** Its name, for the toast. */
  readonly label: string;
}
