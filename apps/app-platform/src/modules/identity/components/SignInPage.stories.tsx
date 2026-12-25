import type { Meta } from "@storybook/react-vite";
import {
  PRIVACY_NOTICE_URLS,
  rateLimited,
  refusal,
  SIGN_IN_RECOVERY_CODES,
  signInIn,
  signingIn,
  signInMethods,
  ssoStarted,
  wrongCode,
} from "../../../../test/fixtures/authPageHandlers.ts";
import { at, routeMeta, signedOut } from "../../../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Sign in" } satisfies Meta;

export default meta;

const SIGN_IN = { path: "/sign-in?returnTo=%2Forganization%2Fusers", heading: "Sign in to Fundus" };

/** An organization without an identity provider: the email code alone. */
export const SignIn = signingIn(SIGN_IN, { methods: [signInMethods([])] });

export const SignInInGerman = at(
  { path: "/sign-in", heading: "Bei Fundus anmelden", language: "de" },
  signedOut,
);

/** The installation links its privacy notice, as in demos. */
export const SignInWithPrivacyNotice = signingIn(SIGN_IN, {
  methods: [signInMethods([], false, PRIVACY_NOTICE_URLS)],
});

export const SignInWithPrivacyNoticeInGerman = signingIn(
  { path: "/sign-in", heading: "Bei Fundus anmelden", language: "de" },
  { methods: [signInMethods([], false, PRIVACY_NOTICE_URLS)] },
);

/** A page of the console without a session: the sign-in, which returns to it afterwards. */
export const SignInFromConsole = at({ path: "/notes?a=1&b=2", heading: "Sign in to Fundus" }, signedOut);

/** `prompt=login`: the sign-in asks again although there is a session. */
export const SignInAgain = at({
  path: "/sign-in?prompt=login&returnTo=%2Fteams",
  heading: "Sign in to Fundus",
});

/** The organization has one identity provider: its button, then the email code. */
export const SignInWithOneProvider = signingIn(SIGN_IN, {
  methods: [signInMethods(["Kestrel Entra ID"])],
  start: ssoStarted,
});

/** The organization has two identity providers, in the order they were added. */
export const SignInWithProviders = signingIn(SIGN_IN, {
  methods: [signInMethods(["Kestrel Entra ID", "Kestrel Okta"])],
  start: ssoStarted,
});

/** Single sign-on is enforced: the providers lead, the email code is for emergency (break-glass) accounts. */
export const SignInWithSsoEnforced = signingIn(SIGN_IN, {
  methods: [signInMethods(["Kestrel Entra ID", "Kestrel Okta"], true)],
});

/** The identity provider sent the browser back with `error=sso_failed`. */
export const SignInAfterFailedSso = signingIn(
  { ...SIGN_IN, path: `${SIGN_IN.path}&error=sso_failed` },
  { methods: [signInMethods(["Kestrel Entra ID"])] },
);

/** The platform cannot reach the identity provider (`502`). */
export const SignInWithUnreachableProvider = signingIn(SIGN_IN, {
  methods: [signInMethods(["Kestrel Entra ID"])],
  start: refusal(502, "oauth_discovery_failed"),
});

/** The identity provider was removed meanwhile (`404`); then only the email code is left. */
export const SignInWithRemovedProvider = signingIn(SIGN_IN, {
  methods: [signInMethods(["Kestrel Entra ID"]), signInMethods([])],
  start: refusal(404, "not_found"),
});

/** The platform refuses to start a sign-in for 20 seconds (`429`, `Retry-After: 20`). */
export const SignInRateLimited = signingIn(SIGN_IN, { start: rateLimited(20) });

/** No further code goes out for two hours (`429`, `Retry-After: 7200`). */
export const SignInWithoutCode = signingIn(SIGN_IN, { start: rateLimited(7200) });

/** Wrong codes: one attempt is left after the first, the sign-in failed after the second. */
export const SignInWithWrongCodes = signingIn(SIGN_IN, {
  verifyEmailCode: wrongCode,
  read: [signInIn("code_sent", { attemptsRemaining: 1, resendAvailableAt: null }), signInIn("failed")],
});

/** The organization requires an authenticator app, which the user sets up during the sign-in. */
export const SignInEnrollingMfa = signingIn(SIGN_IN, {
  verifyEmailCode: signInIn("mfa_enrollment_required"),
  enrollMfa: signInIn(
    "mfa_enrollment_required",
    {},
    { credential: "otpauth://totp/Fundus:ada?secret=JBSWY3DPEHPK3PXP" },
  ),
  verifyMfa: signInIn("completed", {}, { credential: SIGN_IN_RECOVERY_CODES }),
  read: [signInIn("completed")],
  sessionEmail: "ada@kestrel.example",
});

/** The user has an authenticator app: the sign-in asks for its code after the email code. */
export const SignInWithMfa = signingIn(SIGN_IN, {
  verifyEmailCode: signInIn("mfa_required"),
  read: [signInIn("mfa_required")],
});

/** The sign-in of this page completed meanwhile, but the browser's session is another account's. */
export const SignInCompletedForAnotherAccount = signingIn(SIGN_IN, {
  read: [signInIn("completed")],
  sessionEmail: "eve@kestrel.example",
});

/** The state of the sign-in cannot be read once (`503`), then it asks for the authenticator code. */
export const SignInUnreadable = signingIn(SIGN_IN, {
  verifyEmailCode: wrongCode,
  read: [refusal(503, "unavailable"), signInIn("mfa_required")],
});

/** The sign-in is gone (`404`) when the page reads it again. */
export const SignInGone = signingIn(SIGN_IN, { read: [refusal(404, "not_found")] });

/** An address that is not a screen without the console: the console's page, not the sign-in. */
export const SignInSubpage = at({ path: "/sign-in/more", heading: "Page not found" });

// With a session, the sign-in leaves at once: for `returnTo` if it is a path of the page's own origin and not the
// sign-in itself, else for the start page.

/** Returns to a page of the console. */
export const ReturnToConsolePage = at({
  path: "/sign-in?returnTo=%2Fnotes%2Fnotebooks%3Fx%3D1",
  heading: "Left for /notes/notebooks?x=1",
});

/** Returns to the repeated `authorize` request of an OAuth client. */
export const ReturnToAuthorize = at({
  path: "/sign-in?returnTo=%2Fapi%2Fplatform%2Fv1%2Fauth%2Foauth%2Fauthorize%3Fclient_id%3Dc%26state%3Ds",
  heading: "Left for /api/platform/v1/auth/oauth/authorize?client_id=c&state=s",
});

/** Without `returnTo`. */
export const ReturnToNothing = at({ path: "/sign-in", heading: "Left for /" });

/** Never to another origin. */
export const ReturnToOtherOrigin = at({
  path: "/sign-in?returnTo=https%3A%2F%2Fevil.example%2F",
  heading: "Left for /",
});

/** Never to another origin without a scheme. */
export const ReturnToSchemeRelative = at({
  path: "/sign-in?returnTo=%2F%2Fevil.example%2F",
  heading: "Left for /",
});

/** Never to another origin behind a backslash. */
export const ReturnToBackslash = at({ path: "/sign-in?returnTo=%2F%5Cevil.example", heading: "Left for /" });

/** Never to another origin behind a tab, which the browser drops. */
export const ReturnToTab = at({ path: "/sign-in?returnTo=%2F%09%2Fevil.example", heading: "Left for /" });

/** Never to the sign-in itself. */
export const ReturnToSignIn = at({
  path: "/sign-in?returnTo=%2Fsign-in%3FreturnTo%3D%2F",
  heading: "Left for /",
});

/** Never to the sign-in with a trailing slash. */
export const ReturnToSignInWithSlash = at({
  path: "/sign-in?returnTo=%2Fsign-in%2F%3Fprompt%3Dlogin",
  heading: "Left for /",
});

/** Never to the sign-in by a dot segment. */
export const ReturnToSignInByDots = at({
  path: "/sign-in?returnTo=%2Fnotes%2F..%2Fsign-in",
  heading: "Left for /",
});

/** Never to the sign-in in percent-encoding. */
export const ReturnToEncodedSignIn = at({ path: "/sign-in?returnTo=%2F%2573ign-in", heading: "Left for /" });

/** Never to a path that cannot be decoded. */
export const ReturnToBrokenEncoding = at({ path: "/sign-in?returnTo=%2F%25E0", heading: "Left for /" });
