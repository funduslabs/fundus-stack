import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Permission" } satisfies Meta;

export default meta;

export const Permission = at({ path: "/organization/permissions/notes.use", heading: "Use Notes" });
