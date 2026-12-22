import type { ISecretFieldProps } from "./ISecretFieldProps.ts";

/** Props of {@link SecretFieldControl}: those of a `SecretField` that can be changed. */
export interface ISecretFieldControlProps extends ISecretFieldProps {
  /** Called with the reference of the chosen secret, or `null` when the user removed it. */
  readonly onChange: (value: string | null) => void;
}
