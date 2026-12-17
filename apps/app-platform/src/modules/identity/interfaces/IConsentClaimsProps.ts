import type { Language } from "@fundusstack/module-sdk";
import type { IAuthorization } from "./IAuthorization.ts";

/** Props of `ConsentClaims`. */
export interface IConsentClaimsProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The authorization whose claims are shown. */
  readonly authorization: IAuthorization;
}
