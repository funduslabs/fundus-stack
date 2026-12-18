import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/My applications" } satisfies Meta;

export default meta;

export const MyApplications = at({ path: "/account/applications", heading: "My applications" });
