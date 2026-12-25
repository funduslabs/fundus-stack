import type { Language } from "@fundusstack/module-sdk";
import type { ISignInOffer } from "./ISignInOffer.ts";

/** Props of `PrivacyNoticeLink`. */
export interface IPrivacyNoticeLinkProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The address of the notice, by language. */
  readonly urls: NonNullable<ISignInOffer["privacyNoticeUrls"]>;
}
