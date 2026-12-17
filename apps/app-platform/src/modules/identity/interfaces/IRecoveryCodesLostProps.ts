import type { Language } from "@fundusstack/module-sdk";

/** Props of `RecoveryCodesLost`. */
export interface IRecoveryCodesLostProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The user goes on. */
  readonly onContinue: () => void;
}
