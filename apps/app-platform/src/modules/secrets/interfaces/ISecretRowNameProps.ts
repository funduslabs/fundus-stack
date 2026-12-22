import type { ISecretRow } from "./ISecretRow.ts";

/** Props of `SecretRowName`. */
export interface ISecretRowNameProps {
  /** The folder or secret. */
  readonly row: ISecretRow;
  /** Shows the path of its folder below the name, for search results. */
  readonly isPathShown: boolean;
}
