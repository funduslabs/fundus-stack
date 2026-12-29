import type { IAccessChoiceProps } from "./IAccessChoiceProps.ts";

/** Props of `AccessChoice`. */
export interface IAccessChoiceByKindProps extends IAccessChoiceProps {
  /** Whether roles or permissions are chosen. */
  readonly kind: "roles" | "permissions";
}
