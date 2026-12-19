import type { IExternalIdentityKey } from "./IExternalIdentityKey.ts";

/**
 * A link of a user to an account at an identity provider, to store.
 */
export interface INewExternalIdentity extends IExternalIdentityKey {
  /** The user. */
  readonly userId: string;
}
