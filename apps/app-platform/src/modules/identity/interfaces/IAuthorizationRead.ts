import type { IAuthorization } from "./IAuthorization.ts";

/** The read of an authorization by the consent screen. */
export interface IAuthorizationRead {
  /** The authorization; `undefined` until it is read. */
  readonly authorization: IAuthorization | undefined;
  /** Why it could not be read; `undefined` while it loads or once it is read. */
  readonly failure: unknown;
}
