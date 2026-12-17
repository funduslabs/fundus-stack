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

/** The screens without the console, in the order `authPageOf` checks them. */
const AUTH_PAGES: readonly (keyof typeof AUTH_PATHS)[] = ["signIn", "consent", "acceptInvitation"];

/** Which screen without the console a path is, if any. */
export function authPageOf(pathname: string): keyof typeof AUTH_PATHS | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/u, "") : pathname;
  return AUTH_PAGES.find((page) => AUTH_PATHS[page] === path);
}
