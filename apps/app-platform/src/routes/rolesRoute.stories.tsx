import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Roles" } satisfies Meta;

export default meta;

export const Roles = at({ path: "/organization/roles", heading: "Roles" });

export const CreateRole = at({
  path: "/organization/roles?action=create",
  heading: "Roles",
  dialog: "Create a role",
});
