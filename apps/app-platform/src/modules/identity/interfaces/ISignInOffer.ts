import type { Language } from "@fundusstack/module-sdk";
import type { IAuthMethod } from "@fundusstack/module-sdk/components";

/** What the address offers for signing in (`GET /auth/sign-in-methods`). */
export interface ISignInOffer {
  /** The methods of the `LoginScreen`. */
  readonly methods: readonly IAuthMethod[];
  /** The address of the privacy notice, by language; `undefined` when the installation links none here. */
  readonly privacyNoticeUrls?: Readonly<Record<Language, string>> | undefined;
}
