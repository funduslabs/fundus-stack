import type { Session } from "./Session.ts";

/**
 * The result of a reauthentication inside its transaction: the confirmed
 * session, or a wrong code (and whether it revoked the session).
 */
export type ReauthenticationOutcome =
  | { readonly kind: "confirmed"; readonly session: Session }
  | { readonly kind: "wrong_code"; readonly pointer: string }
  | { readonly kind: "no_active_factor" };
