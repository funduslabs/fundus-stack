import type { IAuthorization } from "./IAuthorization.ts";

/** The user's answer to an authorization. */
export interface IAuthorizationDecision {
  /** The authorization the consent screen showed. */
  readonly authorization: IAuthorization;
  /** Whether the user allowed it. */
  readonly isApproved: boolean;
}
