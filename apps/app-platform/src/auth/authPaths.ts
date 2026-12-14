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

/** Which screen without the console a path is, if any. */
export function authPageOf(pathname: string): keyof typeof AUTH_PATHS | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/u, "") : pathname;
  for (const [page, pagePath] of Object.entries(AUTH_PATHS)) {
    if (path === pagePath) return page as keyof typeof AUTH_PATHS;
  }
  return undefined;
}
