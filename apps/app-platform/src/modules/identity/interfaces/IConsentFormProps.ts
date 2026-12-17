import type { Language } from "@fundusstack/module-sdk";
import type { IAuthorization } from "./IAuthorization.ts";

/** Props of `ConsentForm`. */
export interface IConsentFormProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The authorization the application asks for. */
  readonly authorization: IAuthorization;
  /** Whether the browser is on its way back to the application. */
  readonly isLeaving: boolean;
  /** Whether the answer is being saved or was saved. */
  readonly isBusy: boolean;
  /** The message of the last failure. */
  readonly error: string | undefined;
  /** The user allowed or denied. */
  readonly onDecide: (isApproved: boolean) => void;
}
