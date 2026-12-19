/**
 * The configured operator whose access a server command resets.
 */
export interface IResetOperatorAccessArgs {
  /** Address of the operator, as in `platform.operators`. */
  readonly email: string;
}
