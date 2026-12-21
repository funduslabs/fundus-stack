import type { ISecretStatus } from "./ISecretStatus.ts";

/** Props of {@link SecretStatusBadge}. */
export interface ISecretStatusBadgeProps {
  /** The status to show; `ok` shows nothing. */
  readonly status: ISecretStatus;
}
