import type { Language } from "@fundusstack/module-sdk";

/** The attributes of `GET /organization` the settings read and change. */
export interface IOrganizationAttributes {
  /** The organisation's name. */
  readonly name: string;
  /** The host its members sign in at. */
  readonly host: string;
  /** The domain it shares with others; absent for an address of its own. */
  readonly baseDomain?: string;
  /** The language new members start with. */
  readonly defaultLocale: Language;
  /** The organisation's settings; a security setting left out is off. */
  readonly settings?: {
    /** The settings of the sign-in. */
    readonly security?: {
      /** Whether everyone who signs in with an email code needs an authenticator app. */
      readonly isMfaRequired?: boolean;
      /** Whether members sign in with an identity provider; only break-glass accounts use an email code. */
      readonly isSsoEnforced?: boolean;
      /** Whether the first single sign-on of someone without an account creates one. */
      readonly isJustInTimeProvisioningEnabled?: boolean;
    };
  };
}
