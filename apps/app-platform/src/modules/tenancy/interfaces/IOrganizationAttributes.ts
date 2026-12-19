import type { Language } from "@fundusstack/module-sdk";

/** The attributes of `GET /organization` the settings read and change. */
export interface IOrganizationAttributes {
  /** The organisation's name. */
  readonly name: string;
  /** The host its members sign in at. */
  readonly host: string;
  /** The language new members start with. */
  readonly defaultLocale: Language;
  /** The organisation's settings; without a security setting MFA is not required. */
  readonly settings?: {
    /** The settings of the sign-in. */
    readonly security?: {
      /** Whether everyone who signs in with an email code needs an authenticator app. */
      readonly isMfaRequired?: boolean;
    };
  };
}
