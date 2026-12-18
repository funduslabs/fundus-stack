import type { Session } from "./Session.ts";

/**
 * The result of a reauthentication inside its transaction: the confirmed
 * session, or a wrong code, which is returned, not refused, so that the
 * counted failure is committed before the `422` is answered.
 */
export type ReauthenticationOutcome =
  | { readonly kind: "confirmed"; readonly session: Session }
  | { readonly kind: "wrong_code"; readonly pointer: string };
