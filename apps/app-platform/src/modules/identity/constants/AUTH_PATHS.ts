/**
 * The screens of the platform that run without the console: sign-in and
 * consent, whose paths the OAuth authorization endpoint sends browsers to
 * (`oauth.signInPath`, `oauth.consentPath` of `service-platform`), and the
 * link of the invitation mail. They are no product slugs.
 */
export const AUTH_PATHS = {
  signIn: "/sign-in",
  consent: "/consent",
  acceptInvitation: "/invitations/accept",
} as const;
