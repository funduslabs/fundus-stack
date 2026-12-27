import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Not found" } satisfies Meta;

export default meta;

export const NotFound = at({ path: "/no-such-page", heading: "Page Not Found" });
