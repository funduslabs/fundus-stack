import type { Language } from "@fundusstack/module-sdk";

/** Props of `ConsentActions`. */
export interface IConsentActionsProps {
  /** The language of the screen. */
  readonly language: Language;
  /** Whether the answer is being saved or was saved. */
  readonly isBusy: boolean;
  /** The user allowed or denied. */
  readonly onDecide: (isApproved: boolean) => void;
}
