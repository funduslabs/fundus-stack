import type { Language } from "@fundusstack/module-sdk";

/** What the form of the organisation's settings edits. */
export interface IOrganizationSettingsDraft {
  /** The organisation's name, as typed. */
  readonly name: string;
  /** The language new members start with. */
  readonly defaultLocale: Language;
  /** Whether everyone who signs in with an email code needs an authenticator app. */
  readonly isMfaRequired: boolean;
}
