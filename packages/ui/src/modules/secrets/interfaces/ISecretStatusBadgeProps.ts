import type { ISecretStatus } from "./ISecretStatus.ts";

/** Props of {@link SecretStatusBadge}. */
export interface ISecretStatusBadgeProps {
  /** The status to show; `ok` and `unknown` show nothing. */
  readonly status: ISecretStatus;
}
