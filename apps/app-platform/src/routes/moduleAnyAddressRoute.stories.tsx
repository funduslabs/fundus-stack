import type { Meta } from "@storybook/react-vite";
import { at, routeMeta } from "../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Module any address" } satisfies Meta;

export default meta;

/** An address below a module that none of its pages has. */
export const NotesAddressNotFound = at({ path: "/notes/no-such-page", heading: "Page Not Found" });

export const McpGatewayAddressNotFound = at({ path: "/mcp-gateway/no-such-page", heading: "Page Not Found" });

export const ConnectorAddressNotFound = at({ path: "/connector/no-such-page", heading: "Page Not Found" });
