import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * Whose sign-in codes are counted together: those of one address in one
 * realm, apart for the browsers that signed in with it before, so that
 * nobody else can use theirs up.
 */
export interface ISignInCodeLane {
  /** The tenant or the operator partition. */
  readonly realm: ISignInRealm;
  /** The address, lower case. */
  readonly email: string;
  /** Whether the browser signed in with the address before (`isKnownBrowser`). */
  readonly isKnownBrowser: boolean;
}
