import type { Meta } from "@storybook/react-vite";
import { ADMIN, MEMBER } from "../../test/fixtures/platformFixtures.ts";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Teams" } satisfies Meta;

export default meta;

export const Teams = at({ path: "/organization/teams", heading: "Teams" });

/** Opened by a link that names a member: their details are open beside the teams. */
export const TeamsWithOpenMember = at({
  path: `/organization/teams?open=users:${MEMBER.userId}`,
  heading: "Teams",
});

/** Opened by a link that names a team: its members and access are open beside the teams. */
export const TeamsWithOpenTeam = at({
  path: "/organization/teams?open=teams:01900000-0003-7656-8e67-000000000000",
  heading: "Teams",
});

/** A member chosen in the drawer of a team: an arrow leads back to the team. */
export const TeamsWithMemberOfOpenTeam = at({
  path: `/organization/teams?open=users:${MEMBER.userId}&from=teams:01900000-0003-7656-8e67-000000000000`,
  heading: "Teams",
});

export const CreateTeam = at({
  path: "/organization/teams?action=create",
  heading: "Teams",
  dialog: "Create a Team",
});

/** An admin who is not an owner: the platform refuses to give a new team the role "Owner", and a toast says so. */
export const CreateTeamAsAdmin = at(
  { path: "/organization/teams?action=create", heading: "Teams", dialog: "Create a Team" },
  { persona: { ...ADMIN, userId: MEMBER.userId } },
);
