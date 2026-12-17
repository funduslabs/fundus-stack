/** Props of `RevokeApplicationButton`. */
export interface IRevokeApplicationButtonProps {
  /** The name of the application. */
  readonly name: string;
  /** Whether it is being revoked. */
  readonly isPending: boolean;
  /** Revokes it. */
  readonly onConfirm: () => void;
}
