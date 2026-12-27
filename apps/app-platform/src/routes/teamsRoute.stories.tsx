import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Teams" } satisfies Meta;

export default meta;

export const Teams = at({ path: "/organization/teams", heading: "Teams" });

export const CreateTeam = at({
  path: "/organization/teams?action=create",
  heading: "Teams",
  dialog: "Create a Team",
});
