import type { IKeyRing } from "@fundusstack/secrets";
import type { MfaCodeInput } from "./MfaCodeInput.ts";
import type { RealmTransactionStep } from "./RealmTransactionStep.ts";

/**
 * A code to check against the active authenticator apps and unused
 * recovery codes of a user or operator.
 */
export interface CheckMfaCodeInput extends RealmTransactionStep, MfaCodeInput {
  /** The user or operator. */
  readonly subjectId: string;
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
