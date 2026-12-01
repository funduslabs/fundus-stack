import type { SignInOutcome } from "./SignInOutcome.ts";

/**
 * The result of checking a code inside the sign-in transaction. A wrong
 * code is returned, not thrown, so that the used attempt is committed
 * before the `422` is answered.
 */
export type VerificationResult =
  | { readonly kind: "verified"; readonly outcome: SignInOutcome }
  | { readonly kind: "wrong_code"; readonly pointer: string };
