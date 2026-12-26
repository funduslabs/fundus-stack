import type { IKeyRing } from "@fundusstack/server-sdk/secrets";
import type { IMfaCode } from "./IMfaCode.ts";
import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";

/**
 * A code to check against the active authenticator apps and unused
 * recovery codes of a user or operator.
 */
export interface ICheckMfaCodeArgs extends IRealmTransactionStep, IMfaCode {
  /** The user or operator. */
  readonly subjectId: string;
  /** The data keys of the realm (`mfaKeyRingOf`). */
  readonly keyRing: IKeyRing;
}
