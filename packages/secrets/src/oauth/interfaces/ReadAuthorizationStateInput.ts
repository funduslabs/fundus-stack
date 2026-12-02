import type { OAuthGrantOwner } from "./OAuthGrantOwner.ts";

/**
 * A callback's `state` and the person whose session received it.
 */
export interface ReadAuthorizationStateInput {
  /** The `state` query parameter of the callback. */
  readonly state: string;
  /** The signed-in person; must be the one who started. */
  readonly owner: OAuthGrantOwner;
}
