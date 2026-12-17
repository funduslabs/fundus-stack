/**
 * The configured operator whose access a server command resets.
 */
export interface OperatorAccessResetInput {
  /** Address of the operator, as in `platform.operators`. */
  readonly email: string;
}
