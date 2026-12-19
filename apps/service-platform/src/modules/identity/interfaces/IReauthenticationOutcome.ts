import type { ISession } from "./ISession.ts";

/**
 * The result of a reauthentication inside its transaction: the confirmed
 * session, or a wrong code, which is returned, not refused, so that the
 * counted failure is committed before the `422` is answered.
 */
export type IReauthenticationOutcome =
  | { readonly kind: "confirmed"; readonly session: ISession }
  | { readonly kind: "wrong_code"; readonly pointer: string };
