import type { Meta } from "@storybook/react-vite";
import { http, HttpResponse } from "msw";
import { invitations, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { platformHandlers } from "../../test/fixtures/platformHandlers.ts";
import type { RouteParameter } from "../../test/fixtures/RouteStory.tsx";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Users" } satisfies Meta;

export default meta;

const INVITATIONS = "*/api/platform/v1/organization/invitations";
const JSON_API = { "content-type": "application/vnd.api+json" };
const users: RouteParameter = { path: "/organization/users", heading: "Users" };

export const Users = at(users);

export const UsersAsMember = at(users, { persona: MEMBER });

export const InviteUser = at({
  path: "/organization/users?action=invite",
  heading: "Users",
  dialog: "Invite a User",
});

/** The platform shows the viewer no users: the page says so instead of a list. */
export const UsersHidden: RouteStoryObj = {
  parameters: {
    route: users,
    mockApi: {
      handlers: {
        platform: [
          http.get("*/api/platform/v1/organization/users", () =>
            HttpResponse.json(
              { errors: [{ status: "403", code: "permission_missing", detail: "Not allowed." }] },
              { status: 403, headers: JSON_API },
            ),
          ),
          ...platformHandlers({ persona: { userId: MEMBER.userId, permissions: [] } }),
        ],
      },
    },
  },
};

/** The first invitation is refused, the address was invited meanwhile; the next attempt goes through. */
export const InviteUserRefusedOnce: RouteStoryObj = {
  parameters: {
    route: users,
    mockApi: {
      handlers: {
        platform: [
          http.post(
            INVITATIONS,
            () =>
              HttpResponse.json(
                { errors: [{ status: "409", code: "already_invited", detail: "Invited." }] },
                { status: 409, headers: JSON_API },
              ),
            { once: true },
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** The platform refuses the roles once: the viewer lacks a permission that one of them gives. */
export const InviteUserRolesRefusedOnce: RouteStoryObj = {
  parameters: {
    route: { path: "/organization/users?action=invite", heading: "Users", dialog: "Invite a User" },
    mockApi: {
      handlers: {
        platform: [
          http.post(
            INVITATIONS,
            () =>
              HttpResponse.json(
                { errors: [{ status: "403", code: "permission_not_held", detail: "Not held." }] },
                { status: 403, headers: JSON_API },
              ),
            { once: true },
          ),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** The pending invitations in pages: the first links to a next page with another filter, the second to another list. */
export const InvitationsInPages: RouteStoryObj = {
  parameters: {
    route: users,
    mockApi: {
      handlers: {
        platform: [
          http.get(INVITATIONS, ({ request }) => {
            const second = new URL(request.url).searchParams.get("page[after]") === "c1";
            const next = second
              ? "/api/platform/v1/organization/users?page[after]=c2"
              : "/api/platform/v1/organization/invitations?page[after]=c1&filter[status]=accepted";
            return HttpResponse.json(
              { data: [invitations[second ? 1 : 0]], links: { next } },
              { headers: JSON_API },
            );
          }),
          ...platformHandlers(),
        ],
      },
    },
  },
};

/** Bob is an emergency account, marked in the list. */
export const UsersWithEmergencyAccount = at(users, { breakGlassUserIds: [MEMBER.userId] });
