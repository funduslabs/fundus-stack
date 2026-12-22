import type { ISecretDetail } from "./ISecretDetail.ts";

/** Props of the parts of a secret's page. */
export interface ISecretDetailProps {
  /** The secret. */
  readonly detail: ISecretDetail;
}
