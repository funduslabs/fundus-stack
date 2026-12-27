import type { Meta } from "@storybook/react-vite";
import {
  PRIVACY_NOTICE_URLS,
  rateLimited,
  refusal,
  signInIn,
  signingIn,
  signInMethods,
} from "../../../../test/fixtures/authPageHandlers.ts";
import { at, routeMeta, signedOut } from "../../../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Accept invitation" } satisfies Meta;

export default meta;

const ACCEPT = { path: "/invitations/accept#token=story-invitation", heading: "Join Your Organization" };

export const AcceptInvitation = at(ACCEPT, signedOut);

/** The installation links its privacy notice, as in demos. */
export const AcceptInvitationWithPrivacyNotice = signingIn(ACCEPT, {
  methods: [signInMethods([], false, PRIVACY_NOTICE_URLS)],
});

/** The organization requires an authenticator app, which the new user sets up next. */
export const AcceptInvitationWithMfa = signingIn(ACCEPT, {
  acceptInvitation: signInIn("mfa_enrollment_required"),
});

/** The platform refuses to accept for 10 seconds (`429`, `Retry-After: 10`). */
export const AcceptInvitationRateLimited = signingIn(ACCEPT, { acceptInvitation: rateLimited(10) });

/** The invitation is invalid, expired or used; the platform does not say which. */
export const AcceptInvitationInvalid = signingIn(ACCEPT, {
  acceptInvitation: refusal(422, "validation_failed"),
});

/** The link lost its token. */
export const AcceptInvitationWithoutToken = at(
  { path: "/invitations/accept", heading: "This invitation link is incomplete" },
  signedOut,
);
