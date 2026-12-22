import type { ISecretRight } from "./ISecretRight.ts";

/** Props of `RightField`. */
export interface IRightFieldProps {
  /** The chosen right. */
  readonly value: ISecretRight;
  /** Called with the right the user chooses. */
  readonly onChange: (right: ISecretRight) => void;
}
