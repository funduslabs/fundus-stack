/** Accepting an invitation, as its form shows it. */
export interface IInvitationAcceptance {
  /** Accepts the invitation with its token and the name others see. */
  readonly accept: (token: string, displayName: string) => void;
  /** Whether the request is under way. */
  readonly isPending: boolean;
  /** Why the last attempt failed; `undefined` when it did not. */
  readonly failure: unknown;
  /** Whether accepting is off after a `429`, until `Retry-After`. */
  readonly isBlocked: boolean;
}
