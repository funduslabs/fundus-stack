/** The parts of `GET /auth/sign-in-methods` the sign-in reads. */
export interface ISignInMethodsDocument {
  /** The sign-in methods of this address. */
  readonly data?: {
    readonly attributes?: {
      readonly isEmailCodeAvailable?: unknown;
      readonly isSsoEnforced?: unknown;
      readonly identityProviders?: unknown;
      readonly privacyNoticeUrls?: unknown;
    };
  };
}
