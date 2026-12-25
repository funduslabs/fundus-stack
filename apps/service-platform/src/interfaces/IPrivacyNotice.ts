import type { IMailLanguage } from "./IMailLanguage.ts";

/** The privacy notice to link for one tenant, or for the operators. */
export interface IPrivacyNotice {
  /** Its address, by language. */
  readonly urls: Readonly<Record<IMailLanguage, string>>;
  /** Who is responsible, by language; only for a demo. */
  readonly controller?: Readonly<Record<IMailLanguage, string>>;
}
