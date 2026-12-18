import type { IOAuthGrantOwner } from "./IOAuthGrantOwner.ts";

/**
 * A callback's `state` and the person whose session received it.
 */
export interface IReadAuthorizationState {
  /** The `state` query parameter of the callback. */
  readonly state: string;
  /** The signed-in person; must be the one who started. */
  readonly owner: IOAuthGrantOwner;
  /** The session binding given to `startAuthorization`, from the browser session the callback arrived in. */
  readonly sessionBinding: string;
}
