import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Role" } satisfies Meta;

export default meta;

export const Role = at({
  path: "/organization/roles/01900000-0002-7617-8564-69746f720000",
  heading: "Auditor",
});
