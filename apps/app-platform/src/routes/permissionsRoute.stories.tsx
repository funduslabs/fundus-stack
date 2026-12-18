import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Permissions" } satisfies Meta;

export default meta;

export const Permissions = at({ path: "/organization/permissions", heading: "Permissions" });
