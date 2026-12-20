import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";
import { testId } from "../../test/fixtures/testId.ts";

const meta = { ...routeMeta, title: "Routes/User" } satisfies Meta;

export default meta;

export const User = at({ path: "/organization/users/01900000-0000-7626-8f62-000000000000", heading: "Bob" });

/** A member sees another user read-only, without their credentials. */
export const UserAsMember = at(
  { path: `/organization/users/${ADMIN.userId}`, heading: "Ada" },
  { persona: MEMBER },
);

/** A member on their own page, where the platform refuses their authenticator apps. */
export const OwnUserWithoutAuthenticatorApps: RouteStoryObj = {
  parameters: {
    route: { path: `/organization/users/${MEMBER.userId}`, heading: "Bob" },
    mockApi: {
      handlers: {
        platform: [
          http.get("*/api/platform/v1/organization/users/:id/mfa-factors", () =>
            HttpResponse.json(
              { errors: [{ status: "403", code: "permission_missing", detail: "Not allowed." }] },
              { status: 403, headers: { "content-type": "application/vnd.api+json" } },
            ),
          ),
          ...platformHandlers({ persona: MEMBER }),
        ],
      },
    },
  },
};

/** A user with an authenticator app an admin can reset. */
export const UserWithAuthenticatorApp = at({
  path: `/organization/users/${testId(0, 0)}`,
  heading: "Amara Okafor",
});

/** An address whose id is not a user id: the page asks the platform nothing. */
export const UserWithInvalidId = at({
  path: "/organization/users/01900000-0000-7626-8f62-000000000000%2F..%2Fusr_ada",
  heading: "User not found",
});

/** A user the platform does not show. */
export const UnknownUser = at({
  path: "/organization/users/01900000-0000-7780-8000-000000000000",
  heading: "User not found",
});

/** Bob is an emergency account; single sign-on is enforced, so he stays one while he is the only one. */
export const EmergencyAccountUser = at(
  { path: `/organization/users/${MEMBER.userId}`, heading: "Bob" },
  { isSsoEnforced: true, breakGlassUserIds: [MEMBER.userId] },
);
