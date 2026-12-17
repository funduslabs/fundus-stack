/** The signed-in user as their profile shows them (`GET /auth/me`). */
export interface IAccount {
  /** The name others see. */
  readonly displayName: string;
  /** The address the user signs in with. */
  readonly email: string;
  /** A connector (SCIM, an identity provider) maintains the name and email address. */
  readonly isManaged: boolean;
}
