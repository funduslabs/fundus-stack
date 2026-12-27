/**
 * The part of SpiceDB answers that carries a ZedToken (`writtenAt`,
 * `deletedAt`, `checkedAt`).
 */
export interface IZedTokenResponse {
  /** The ZedToken. */
  readonly token: string;
}
