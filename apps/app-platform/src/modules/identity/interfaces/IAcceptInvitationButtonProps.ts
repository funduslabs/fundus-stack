import type { Language } from "@fundusstack/module-sdk";

/** Props of `AcceptInvitationButton`. */
export interface IAcceptInvitationButtonProps {
  /** The language of the screen. */
  readonly language: Language;
  /** Whether accepting is off: without a name, or after a `429`. */
  readonly disabled: boolean;
  /** Whether the invitation is being accepted. */
  readonly isPending: boolean;
}
