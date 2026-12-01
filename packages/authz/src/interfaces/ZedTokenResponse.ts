/**
 * The part of SpiceDB answers that carries a ZedToken (`writtenAt`,
 * `deletedAt`, `checkedAt`).
 */
export interface ZedTokenResponse {
  /** The ZedToken. */
  readonly token: string;
}
