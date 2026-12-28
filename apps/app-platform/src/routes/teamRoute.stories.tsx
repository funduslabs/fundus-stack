import type { Meta } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta, type RouteStoryObj } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Team" } satisfies Meta;

export default meta;

const ENGINEERING = "/organization/teams/01900000-0003-7656-8e67-000000000000";

export const Team = at({ path: ENGINEERING, heading: "Engineering" });

/** Opened by a link that names a member: their details are open beside the page. */
export const TeamWithOpenMember = at({
  path: `${ENGINEERING}?open=users:${MEMBER.userId}`,
  heading: "Engineering",
});

/** A member who may read the directory and access but change nothing: no button to change the team. */
export const TeamAsViewer = at(
  { path: ENGINEERING, heading: "Engineering" },
  { persona: { userId: MEMBER.userId, permissions: ["platform.view_directory", "platform.view_access"] } },
);

/**
 * Someone who manages teams but not access: below "Security" the team would inherit a role they do not hold, so
 * the platform refuses that move; below "Finance" it goes.
 */
export const MoveTeamAsTeamManager: RouteStoryObj = {
  ...at(
    { path: ENGINEERING, heading: "Engineering" },
    {
      persona: {
        userId: MEMBER.userId,
        permissions: ["platform.view_directory", "platform.view_access", "platform.manage_teams"],
      },
    },
  ),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body);
    await userEvent.click(await page.findByRole("button", { name: "Edit" }));
    await page.findByRole("dialog", { name: /^Edit .Engineering.$/u }, { timeout: 3000 });
  },
};

/** The owner with German as the language of the account. */
export const TeamInGerman = at(
  { path: ENGINEERING, heading: "Engineering" },
  { persona: { ...ADMIN, locale: "de" } },
);

/** A team that does not exist. */
export const TeamNotFound = at({
  path: "/organization/teams/01900000-0003-7676-8f6e-650000000000",
  heading: "Page Not Found",
});
