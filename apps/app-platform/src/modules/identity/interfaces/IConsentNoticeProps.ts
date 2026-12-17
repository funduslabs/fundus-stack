import type { Language } from "@fundusstack/module-sdk";

/** Props of `ConsentNotice`. */
export interface IConsentNoticeProps {
  /** The language of the screen. */
  readonly language: Language;
  /** Whether the authorization was answered, rather than gone. */
  readonly isDecided: boolean;
}
